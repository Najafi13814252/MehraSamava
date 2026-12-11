import { Suspense } from "react"
import Invoice from "../_components/invoice"

function CheckoutPage({ params }: { params: Promise<{ bookId: string }> }) {
    return (
        <Suspense fallback={<p className="text-sm text-foreground-2">در حال بارگذاری...</p>}>
            <Invoice params={params} />
        </Suspense>
    )
}

export default CheckoutPage