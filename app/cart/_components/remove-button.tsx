"use client"

import { useState, useTransition } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Delete02Icon } from "@hugeicons/core-free-icons"
import { removeFromCart } from "@/app/actions/cart"

export default function RemoveButton({ bookId }: { bookId: string }) {
    const [pending, start] = useTransition()
    const [error, setError] = useState("")

    return (
        <div className="text-left"><button
            type="button"
            disabled={pending}
            aria-label="حذف از سبد خرید"
            onClick={() => start(async () => { setError(""); try { const result = await removeFromCart(bookId); if (!result.ok) setError(result.message); } catch { setError("حذف انجام نشد؛ دوباره تلاش کنید.") } })}
            className="inline-flex size-11 items-center justify-center rounded-lg text-foreground-2 hover:bg-gray-light hover:text-primary disabled:opacity-40"
        >
            <HugeiconsIcon icon={Delete02Icon} className="size-5" />
        </button>
        {error && <p role="alert" className="max-w-32 text-xs text-primary">{error}</p>}</div>
    )
}
