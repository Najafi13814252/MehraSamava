import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import PageHeader from "@/app/(dashboard)/_components/page-header"
import DataTable from "@/app/(dashboard)/_components/data-table"
import Badge from "@/app/(dashboard)/_components/badge"
import ReviewButtons from "./_components/review-buttons"


export default async function EntriesPage({ params }: { params: Promise<{ id: string }> }) {
    await requireAdmin()
    const { id } = await params

    const contest = await prisma.contest.findUnique({ where: { id }, select: { title: true } })
    if (!contest) notFound()

    const entries = await prisma.contestEntry.findMany({
        where: { contestId: id },
        orderBy: { createdAt: "desc" },
        take: 100,
        include: { user: { select: { name: true, mobile: true } }, winner: { select: { id: true } } },
    })

    return (
        <>
            <PageHeader title={`ورودی‌ها: ${contest.title}`} description="بررسی فایل‌های صوتی و نمره‌ی آزمون" />
            <DataTable
                rows={entries}
                columns={[
                    { header: "شرکت‌کننده", cell: (e) => <><p>{e.user.name}</p><p dir="ltr" className="text-xs text-foreground-2 text-right">{e.user.mobile}</p></> },
                    { header: "آزمون", cell: (e) => (e.quizAt ? `${e.score?.toLocaleString("fa-IR")} پاسخ صحیح` : "—") },
                    {
                        header: "صوت",
                        cell: (e) => e.voiceUrl ? (
                            <audio controls preload="none" src={e.voiceUrl} className="h-8 max-w-56" />
                        ) : "—",
                    },
                    {
                        header: "وضعیت صوت",
                        cell: (e) => !e.voiceStatus ? "—"
                            : e.voiceStatus === "APPROVED" ? <Badge tone="success">تأییدشده</Badge>
                                : e.voiceStatus === "REJECTED" ? <Badge tone="danger">ردشده</Badge>
                                    : <Badge tone="warning">در انتظار</Badge>,
                    },
                    { header: "برنده", cell: (e) => (e.winner ? <Badge tone="success">برنده</Badge> : "") },
                    { header: "", cell: (e) => (e.voiceUrl ? <ReviewButtons entryId={e.id} /> : null) },
                    {
                        header: "روش شرکت",
                        cell: (e) =>
                            e.voiceUrl ? (
                                <Badge tone="warning">ارسال صوت</Badge>
                            ) : e.quizAt ? (
                                <Badge tone="success">پاسخ به سؤالات</Badge>
                            ) : (
                                "—"
                            ),
                    },
                ]}
            />
        </>
    )
}