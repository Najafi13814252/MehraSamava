import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import { Button } from "@/components/ui/button"
import PageHeader from "../../_components/page-header"
import DataTable from "../../_components/data-table"
import Badge from "../../_components/badge"
import ContestToggle from "./_components/contest-toggle"

export default async function ContestsPage() {
    await requireAdmin()
    const contests = await prisma.contest.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            book: { select: { title: true } },
            prizes: { select: { quantity: true } },
            _count: { select: { entries: true, winners: true } },
        },
    })
    const now = new Date()

    return (
        <>
            <PageHeader
                title="مسابقه و قرعه‌کشی"
                action={<Link href="/admin-panel/contests/new"><Button>مسابقه جدید</Button></Link>}
            />
            <DataTable
                rows={contests}
                columns={[
                    { header: "مسابقه", cell: (c) => <><p className="font-medium">{c.title}</p><p className="text-xs text-foreground-2">{c.book.title}</p></> },
                    { header: "بازه", cell: (c) => `${c.startsAt.toLocaleDateString("fa-IR")} تا ${c.endsAt.toLocaleDateString("fa-IR")}` },
                    { header: "شرکت‌کننده", cell: (c) => c._count.entries.toLocaleString("fa-IR") },
                    {
                        header: "برندگان",
                        cell: (c) => `${c._count.winners.toLocaleString("fa-IR")} از ${c.prizes.reduce((s, p) => s + p.quantity, 0).toLocaleString("fa-IR")}`,
                    },
                    {
                        header: "وضعیت",
                        cell: (c) =>
                            !c.isActive ? <Badge>غیرفعال</Badge>
                                : c.endsAt < now ? <Badge tone="warning">پایان‌یافته</Badge>
                                    : c.startsAt > now ? <Badge tone="neutral">به‌زودی</Badge>
                                        : <Badge tone="success">در حال برگزاری</Badge>,
                    },
                    {
                        header: "",
                        cell: (c) => (
                            <div className="flex gap-2 justify-end">
                                <Link href={`/admin-panel/contests/${c.id}`}><Button variant="user">ویرایش</Button></Link>
                                <Link href={`/admin-panel/contests/${c.id}/entries`}><Button variant="user">ورودی‌ها</Button></Link>
                                <Link href={`/admin-panel/contests/${c.id}/draw`}><Button variant="outline">قرعه‌کشی</Button></Link>
                                <ContestToggle id={c.id} isActive={c.isActive} />
                            </div>
                        ),
                    },
                ]}
            />
        </>
    )
}