import { Suspense } from "react"
import CartContent from "./_components/cart-content"
import CartContentSkeleton from "./_components/cart-content-skeleton"

export default function CartPage() {
    return (
        <Suspense fallback={<CartContentSkeleton />}>
            <CartContent />
        </Suspense>
    )
}