"use client"

import { useTransition } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Delete02Icon } from "@hugeicons/core-free-icons"
import { removeFromCart } from "@/app/actions/cart"

export default function RemoveButton({ bookId }: { bookId: string }) {
    const [pending, start] = useTransition()

    return (
        <button
            type="button"
            disabled={pending}
            aria-label="حذف از سبد خرید"
            onClick={() => start(async () => { await removeFromCart(bookId) })}
            className="text-foreground-2 hover:text-primary disabled:opacity-40"
        >
            <HugeiconsIcon icon={Delete02Icon} className="size-5" />
        </button>
    )
}