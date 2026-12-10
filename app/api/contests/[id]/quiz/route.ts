import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth/session"
import { assertCanParticipate } from "@/lib/contest"

const bodySchema = z.object({ answers: z.record(z.string(), z.number().int().min(0).max(3)) })

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ message: "ابتدا وارد شوید." }, { status: 401 })

    const body = bodySchema.safeParse(await req.json())
    if (!body.success) return NextResponse.json({ message: "پاسخ‌ها نامعتبر است." }, { status: 400 })

    try {
        await assertCanParticipate(user.id, id)
    } catch (e) {
        return NextResponse.json({ message: (e as Error).message }, { status: 403 })
    }

    const questions = await prisma.question.findMany({ where: { contestId: id } })
    if (questions.length === 0) return NextResponse.json({ message: "سؤالی تعریف نشده است." }, { status: 400 })

    const answers = body.data.answers
    if (questions.some((q) => answers[q.id] === undefined)) {
        return NextResponse.json({ message: "به همه‌ی سؤال‌ها پاسخ دهید." }, { status: 400 })
    }

    const score = questions.filter((q) => answers[q.id] === q.correctIndex).length

    // فقط یک بار: اگر قبلاً آزمون داده، شرط false می‌شود
    const existing = await prisma.contestEntry.findUnique({
        where: { contestId_userId: { contestId: id, userId: user.id } },
    })
    if (existing?.quizAt) {
        return NextResponse.json({ message: "قبلاً در آزمون شرکت کرده‌اید." }, { status: 409 })
    }

    await prisma.contestEntry.upsert({
        where: { contestId_userId: { contestId: id, userId: user.id } },
        create: { contestId: id, userId: user.id, answers, score, quizAt: new Date() },
        update: { answers, score, quizAt: new Date() },
    })

    return NextResponse.json({ success: true }) // نمره را عمداً برنمی‌گردانیم
}