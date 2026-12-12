// app/checkout/page.tsx
import { Suspense } from "react"
import Invoice from "./_components/invoice"

export default function CheckoutPage() {
    return (
        <Suspense fallback={<p className="text-sm text-foreground-2">در حال بارگذاری...</p>}>
            <Invoice />
        </Suspense>
    )
}