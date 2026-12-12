import { Suspense } from "react"
import CartContent from "./_components/cart-content"

export default function CartPage() {
    return (
        <Suspense fallback={<p className="text-sm text-foreground-2">در حال بارگذاری...</p>}>
            <CartContent />
        </Suspense>
    )
}