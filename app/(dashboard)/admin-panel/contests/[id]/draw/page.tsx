import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import PageHeader from "@/app/(dashboard)/_components/page-header"
import StatCard from "@/app/(dashboard)/_components/stat-card"
import DrawPrize from "./_components/draw-prize"


export default async function DrawPage({ params }: { params: Promise<{ id: string }> }) {
    await requireAdmin()
    const { id } = await params

    const contest = await prisma.contest.findUnique({
        where: { id },
        include: {
            prizes: {
                orderBy: { position: "asc" },
                include: { winners: { include: { user: { select: { name: true, mobile: true } } } } },
            },
        },
    })
    if (!contest) notFound()

    const [entries, eligible] = await Promise.all([
        prisma.contestEntry.count({ where: { contestId: id } }),
        prisma.contestEntry.count({
            where: {
                contestId: id,
                winner: null,
                OR: [
                    { voiceStatus: "APPROVED" },
                    { quizAt: { not: null }, score: { gte: contest.minScore } },
                ],
            },
        }),
    ])

    const ended = contest.endsAt <= new Date()

    return (
        <div className="space-y-6">
            <PageHeader title={`قرعه‌کشی: ${contest.title}`} />

            <div className="grid sm:grid-cols-3 gap-4">
                <StatCard label="کل شرکت‌کنندگان" value={entries.toLocaleString("fa-IR")} />
                <StatCard label="واجد شرایطِ باقی‌مانده" value={eligible.toLocaleString("fa-IR")} />
                <StatCard label="وضعیت مسابقه" value={ended ? "پایان‌یافته" : "در حال برگزاری"} />
            </div>

            {!ended && (
                <p className="text-sm text-primary bg-primary/10 rounded-lg p-3">
                    قرعه‌کشی فقط بعد از پایان مسابقه ({contest.endsAt.toLocaleDateString("fa-IR")}) فعال می‌شود.
                </p>
            )}

            <div className="space-y-4">
                {contest.prizes.map((p) => (
                    <DrawPrize
                        key={p.id}
                        contestId={contest.id}
                        prize={{ id: p.id, title: p.title, quantity: p.quantity }}
                        winners={p.winners.map((w) => ({ id: w.id, name: w.user.name, mobile: w.user.mobile }))}
                        canDraw={ended}
                    />
                ))}
            </div>
        </div>
    )
}