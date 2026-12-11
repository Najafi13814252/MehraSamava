import { getStats } from "@/data/dashboard"
import StatCard from "../stat-card"

const fa = (n: number) => n.toLocaleString("fa-IR")

export default async function Stats() {
    const s = await getStats()

    return (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label="درآمد کل" value={`${fa(s.revenue)} تومان`} hint={`${fa(s.paidOrders)} سفارش موفق`} />
            <StatCard label="کتاب فروخته‌شده" value={fa(s.booksSold)} />
            <StatCard label="کاربران" value={fa(s.users)} hint={`${fa(s.newUsers)} عضو جدید در ۷ روز اخیر`} />
            <StatCard label="مسابقه‌ی در حال برگزاری" value={fa(s.activeContests)} />
        </div>
    )
}