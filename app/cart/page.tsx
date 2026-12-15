import { privateMetadata } from "@/lib/seo"

export const metadata = privateMetadata("سبد خرید", "مرور کتاب‌های انتخاب‌شده و مبلغ سبد خرید در خط صوتی.")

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