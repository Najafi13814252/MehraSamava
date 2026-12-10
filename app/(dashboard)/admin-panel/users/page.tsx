import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import PageHeader from "../../_components/page-header"
import DataTable from "../../_components/data-table"
import Badge from "../../_components/badge"

export default async function UsersPage() {
    await requireAdmin()

    const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
            orders: { include: { payments: true } },
        },
    })

    return (
        <>
            <PageHeader title="کاربران و پرداخت‌ها" description="فهرست اعضای باشگاه و سوابق پرداخت" />
            <DataTable
                rows={users}
                columns={[
                    { header: "نام", cell: u => u.name },
                    { header: "موبایل", cell: u => <span dir="ltr">{u.mobile}</span> },
                    { header: "عضویت", cell: u => u.createdAt.toLocaleDateString("fa-IR") },
                    { header: "سفارش‌ها", cell: u => u.orders.length.toLocaleString("fa-IR") },
                    {
                        header: "پرداخت موفق",
                        cell: u => {
                            const paid = u.orders.filter(o => o.status === "PAID")
                            const sum = paid.reduce((s, o) => s + o.amount, 0)
                            return paid.length
                                ? <Badge tone="success">{sum.toLocaleString("fa-IR")}</Badge>
                                : <Badge>ندارد</Badge>
                        },
                    },
                ]}
            />
        </>
    )
}