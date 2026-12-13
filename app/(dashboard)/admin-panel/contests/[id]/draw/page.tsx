import { notFound } from "next/navigation"
import PageHeader from "@/app/(dashboard)/_components/page-header"
import StatCard from "@/app/(dashboard)/_components/stat-card"
import DrawPrize from "./_components/draw-prize"
import { getDraw } from "@/data/dashboard"
import { Suspense } from "react"
import ContestHandlerSkeleton from "../../_components/contest-skeleton"

export default function DrawPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <Suspense fallback={<ContestHandlerSkeleton />}>
            <DrawHandler params={params} />
        </Suspense>
    )
}

async function DrawHandler({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const { contest, eligible, entries, ended } = await getDraw(id)

    if (!contest) notFound()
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