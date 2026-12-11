import { getRecentOrders } from "@/data/dashboard"
import DataTable from "../data-table"

export default async function RecentOrders() {
    const orders = await getRecentOrders()

    return (
        <section className="space-y-3">
            <h2 className="font-bold text-sm">آخرین خریدها</h2>
            <DataTable
                rows={orders}
                empty="هنوز خریدی ثبت نشده است."
                columns={[
                    { header: "کاربر", cell: (o) => o.user.name },
                    { header: "موبایل", cell: (o) => <span dir="ltr">{o.user.mobile}</span> },
                    { header: "کتاب", cell: (o) => o.items.map((i) => i.title).join("، ") },
                    { header: "مبلغ", cell: (o) => `${o.amount.toLocaleString("fa-IR")} تومان` },
                    {
                        header: "زمان",
                        cell: (o) =>
                            o.paidAt?.toLocaleString("fa-IR", { dateStyle: "short", timeStyle: "short" }) ?? "—",
                    },
                ]}
            />
        </section>
    )
}