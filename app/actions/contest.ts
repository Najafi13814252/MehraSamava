"use server"

import { randomInt } from "node:crypto"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import { contestSchema } from "@/schemas/contest"

export async function saveContest(input: unknown, contestId?: string) {
    await requireAdmin()

    const parsed = contestSchema.safeParse(input)
    if (!parsed.success) {
        return { ok: false as const, message: parsed.error.issues[0].message }
    }
    const { questions, prizes, ...contest } = parsed.data

    if (!contestId) {
        await prisma.contest.create({
            data: {
                ...contest,
                questions: {
                    create: questions.map(({ id: _id, ...q }, i) => ({ ...q, position: i + 1 })),
                },
                prizes: {
                    create: prizes.map(({ id: _id, ...p }, i) => ({ ...p, position: i + 1 })),
                },
            },
        })
    } else {
        const existing = await prisma.contest.findUnique({
            where: { id: contestId },
            include: { prizes: { include: { _count: { select: { winners: true } } } } },
        })
        if (!existing) return { ok: false as const, message: "مسابقه یافت نشد." }

        // جایزه‌ای که برنده دارد نباید حذف شود یا تعدادش کمتر از برندگان شود
        const keepPrizeIds = prizes.flatMap((p) => (p.id ? [p.id] : []))
        for (const old of existing.prizes) {
            const won = old._count.winners
            const next = prizes.find((p) => p.id === old.id)
            if (won > 0 && (!next || next.quantity < won)) {
                return { ok: false as const, message: `جایزه «${old.title}» برنده دارد و قابل حذف یا کاهش تعداد نیست.` }
            }
        }

        // بعد از ثبت اولین پاسخ آزمون، سؤال‌ها قفل می‌شوند تا نمره‌ها بی‌اعتبار نشوند
        const quizCount = await prisma.contestEntry.count({
            where: { contestId, quizAt: { not: null } },
        })
        const questionsLocked = quizCount > 0
        const keepQuestionIds = questions.flatMap((q) => (q.id ? [q.id] : []))

        await prisma.$transaction([
            prisma.contest.update({ where: { id: contestId }, data: contest }),

            ...(questionsLocked
                ? []
                : [
                    prisma.question.deleteMany({ where: { contestId, id: { notIn: keepQuestionIds } } }),
                    ...questions.map(({ id, ...q }, i) =>
                        id
                            ? prisma.question.update({ where: { id, contestId }, data: { ...q, position: i + 1 } })
                            : prisma.question.create({ data: { ...q, contestId, position: i + 1 } })
                    ),
                ]),

            prisma.prize.deleteMany({ where: { contestId, id: { notIn: keepPrizeIds } } }),
            ...prizes.map(({ id, ...p }, i) =>
                id
                    ? prisma.prize.update({ where: { id, contestId }, data: { ...p, position: i + 1 } })
                    : prisma.prize.create({ data: { ...p, contestId, position: i + 1 } })
            ),
        ])
    }

    revalidatePath("/admin-panel/contests")
    return { ok: true as const }
}

export async function toggleContest(id: string, isActive: boolean) {
    await requireAdmin()

    if (isActive) {
        const prizes = await prisma.prize.count({ where: { contestId: id } })
        if (prizes === 0) return { ok: false as const, message: "قبل از فعال‌سازی جایزه تعریف کنید." }
    }

    await prisma.contest.update({ where: { id }, data: { isActive } })
    revalidatePath("/admin-panel/contests")
    return { ok: true as const }
}

export async function reviewVoice(entryId: string, status: "APPROVED" | "REJECTED") {
    await requireAdmin()

    const entry = await prisma.contestEntry.findUnique({
        where: { id: entryId },
        include: { winner: true },
    })
    if (!entry) return { ok: false as const, message: "ورودی یافت نشد." }
    if (entry.winner && status === "REJECTED") {
        return { ok: false as const, message: "این شرکت‌کننده برنده شده است؛ ابتدا برنده را حذف کنید." }
    }

    await prisma.contestEntry.update({ where: { id: entryId }, data: { voiceStatus: status } })
    revalidatePath(`/admin-panel/contests/${entry.contestId}/entries`)
    return { ok: true as const }
}

// ───── قرعه‌کشی ─────

export async function runDraw(contestId: string, prizeId: string) {
    await requireAdmin()

    try {
        const result = await prisma.$transaction(
            async (tx) => {
                const contest = await tx.contest.findUnique({ where: { id: contestId } })
                if (!contest) throw new Error("مسابقه یافت نشد.")
                if (contest.endsAt > new Date()) throw new Error("قرعه‌کشی فقط بعد از پایان مسابقه ممکن است.")

                const prize = await tx.prize.findFirst({
                    where: { id: prizeId, contestId },
                    include: { _count: { select: { winners: true } } },
                })
                if (!prize) throw new Error("جایزه یافت نشد.")

                const remaining = prize.quantity - prize._count.winners
                if (remaining <= 0) throw new Error("قرعه‌کشی این جایزه کامل شده است.")

                const eligible = await tx.contestEntry.findMany({
                    where: {
                        contestId,
                        winner: null, // قبلاً برنده نشده
                        OR: [
                            { voiceStatus: "APPROVED" },
                            { quizAt: { not: null }, score: { gte: contest.minScore } },
                        ],
                    },
                    select: { id: true, userId: true },
                })
                if (eligible.length === 0) throw new Error("شرکت‌کننده‌ی واجد شرایطی وجود ندارد.")

                // Fisher–Yates با منبع تصادفی رمزنگارانه
                const pool = [...eligible]
                for (let i = pool.length - 1; i > 0; i--) {
                    const j = randomInt(i + 1)
                        ;[pool[i], pool[j]] = [pool[j], pool[i]]
                }
                const picked = pool.slice(0, remaining)

                await tx.winner.createMany({
                    data: picked.map((e) => ({
                        contestId,
                        prizeId,
                        userId: e.userId,
                        entryId: e.id,
                    })),
                })

                return { drawn: picked.length, short: remaining - picked.length }
            },
            { isolationLevel: "Serializable" }
        )

        revalidatePath(`/admin-panel/contests/${contestId}/draw`)
        return {
            ok: true as const,
            message:
                result.short > 0
                    ? `${result.drawn.toLocaleString("fa-IR")} برنده انتخاب شد؛ ${result.short.toLocaleString("fa-IR")} نفر کمبود شرکت‌کننده‌ی واجد شرایط بود.`
                    : `${result.drawn.toLocaleString("fa-IR")} برنده انتخاب شد.`,
        }
    } catch (e) {
        return { ok: false as const, message: e instanceof Error ? e.message : "خطا در قرعه‌کشی." }
    }
}

export async function removeWinner(winnerId: string) {
    await requireAdmin()
    const w = await prisma.winner.delete({ where: { id: winnerId } })
    revalidatePath(`/admin-panel/contests/${w.contestId}/draw`)
}