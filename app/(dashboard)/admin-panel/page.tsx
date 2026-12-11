import { Suspense } from "react"
import PageHeader from "../_components/page-header"
import Skeleton from "../_components/overview/skeleton"
import Attention from "../_components/overview/attention"
import SalesChart from "../_components/overview/sales-chart"
import TopBooks from "../_components/overview/top-books"
import RecentOrders from "../_components/overview/recent-orders"
import Stats from "../_components/overview/stats"

export default function OverviewPage() {
    return (
        <div className="space-y-6">
            <PageHeader title="نمای کلی" description="خلاصه‌ی وضعیت باشگاه کتاب صوتی" />

            <Suspense fallback={<Skeleton />}><Stats /></Suspense>
            <Suspense fallback={<Skeleton className="h-24" />}><Attention /></Suspense>

            <div className="grid xl:grid-cols-3 gap-4">
                <div className="xl:col-span-2">
                    <Suspense fallback={<Skeleton className="h-64" />}><SalesChart /></Suspense>
                </div>
                <Suspense fallback={<Skeleton className="h-64" />}><TopBooks /></Suspense>
            </div>

            <Suspense fallback={<Skeleton className="h-48" />}><RecentOrders /></Suspense>
        </div>
    )
}