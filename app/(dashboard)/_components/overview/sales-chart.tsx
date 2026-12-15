import { getSalesSeries } from "@/data/dashboard"
import EmptyState from "@/components/feedback/empty-state"

export default async function SalesChart() {
    const series = await getSalesSeries(14)
    const max = Math.max(...series.map((s) => s.amount), 1)
    const total = series.reduce((s, d) => s + d.amount, 0)
    const orders = series.reduce((s, d) => s + d.count, 0)

    return (
        <section className="bg-white border border-gray-middle rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-sm">فروش ۱۴ روز اخیر</h2>
                <p className="text-xs text-foreground-2">
                    {total.toLocaleString("fa-IR")} تومان · {orders.toLocaleString("fa-IR")} سفارش
                </p>
            </div>

            {orders === 0 ? <EmptyState title="در این بازه خرید موفقی ثبت نشده است" description="نمودار پس از ثبت پرداخت موفق به‌روز می‌شود. پرداخت‌های در حال بررسی در بخش پرداخت‌ها قابل پیگیری هستند." href="/admin-panel/payments" action="مشاهده پرداخت‌ها" /> : <div className="flex items-end gap-1.5 h-44">
                {series.map((d, i) => (
                    <div key={i} className="flex-1 h-full flex flex-col justify-end gap-1.5 min-w-0">
                        <div
                            className="w-full rounded-t bg-primary/80 hover:bg-primary duration-150"
                            style={{ height: `${d.amount ? Math.max((d.amount / max) * 100, 4) : 1}%` }}
                            title={`${d.label}: ${d.amount.toLocaleString("fa-IR")} تومان (${d.count.toLocaleString("fa-IR")} سفارش)`}
                        />
                        <span className="text-[10px] text-foreground-2 text-center truncate">{d.label}</span>
                    </div>
                ))}
            </div>}
        </section>
    )
}
