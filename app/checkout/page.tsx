import { privateMetadata } from "@/lib/seo"

export const metadata = privateMetadata("تکمیل خرید", "بررسی صورتحساب و پرداخت امن خرید کتاب صوتی.")

// app/checkout/page.tsx
import { Suspense } from "react"
import Invoice from "./_components/invoice"
import PageLoading from "@/components/feedback/page-loading"

export default function CheckoutPage() {
    return (
        <Suspense fallback={<PageLoading label="در حال دریافت خلاصه سفارش…" />}>
            <Invoice />
        </Suspense>
    )
}
