// users/[id]/page.tsx
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getUserDetail } from "@/data/users"
import { fa, formatDateTime } from "@/lib/format"
import PageHeader from "@/app/(dashboard)/_components/page-header"
import DataTable from "@/app/(dashboard)/_components/data-table"
import Badge from "@/app/(dashboard)/_components/badge"
import PaymentStatusBadge from "@/app/(dashboard)/_components/payment-status-badge"
import PageLoading from "@/app/(dashboard)/_components/page-loading"

async function UserDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const user = await getUserDetail(id)
    if (!user) notFound()

    const paid = user.orders.filter((o) => o.status === "PAID")

    return (
        <div className="space-y-6">
            <PageHeader title={user.name} description={`عضو از ${formatDateTime(user.createdAt)}`} />

            <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white border border-gray-middle rounded-lg p-4">
                    <p className="text-sm text-foreground-2">موبایل</p>
                    <p dir="ltr" className="text-lg font-bold mt-2 text-right">{user.mobile}</p>
                </div>
                <div className="bg-white border border-gray-middle rounded-lg p-4">
                    <p className="text-sm text-foreground-2">سفارش موفق</p>
                    <p className="text-lg font-bold mt-2">{fa(paid.length)}</p>
                </div>
                <div className="bg-white border border-gray-middle rounded-lg p-4">
                    <p className="text-sm text-foreground-2">مجموع پرداخت</p>
                    <p className="text-lg font-bold mt-2">{fa(paid.reduce((s, o) => s + o.amount, 0))} تومان</p>
                </div>
            </div>

            <DataTable
                rows={user.orders}
                empty="این کاربر هنوز سفارشی ثبت نکرده است."
                columns={[
                    { header: "تاریخ", cell: (o) => formatDateTime(o.createdAt) },
                    { header: "کتاب", cell: (o) => o.items.map((i) => i.title).join("، ") },
                    { header: "مبلغ", cell: (o) => `${fa(o.amount)} تومان` },
                    {
                        header: "سفارش",
                        cell: (o) => <Badge tone={o.status === "PAID" ? "success" : "neutral"}>{o.status === "PAID" ? "پرداخت‌شده" : o.status === "CANCELLED" ? "لغوشده" : "در انتظار"}</Badge>,
                    },
                    {
                        header: "تلاش‌های پرداخت",
                        cell: (o) => (
                            <div className="flex gap-1 flex-wrap">
                                {o.payments.map((p) => <PaymentStatusBadge key={p.id} status={p.status} />)}
                            </div>
                        ),
                    },
                ]}
            />
        </div>
    )
}

export default function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <Suspense fallback={<PageLoading />}>
            <UserDetail params={params} />
        </Suspense>
    )
}