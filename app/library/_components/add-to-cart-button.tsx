"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { addToCart } from "@/app/actions/cart"

export default function AddToCartButton({ bookId }: { bookId: string }) {
    const router = useRouter()
    const [pending, start] = useTransition()
    const [error, setError] = useState("")

    function handleClick() {
        setError("")

        start(async () => {
            try {
            const result = await addToCart(bookId)

            if (!result.ok) {
                setError(result.message)
                return
            }

            router.push("/cart")
            } catch {
                setError("افزودن کتاب انجام نشد. اتصال را بررسی کنید و دوباره تلاش کنید.")
            }
        })
    }

    return (
        <div className="flex flex-col items-end gap-y-1">
            <Button size="lg" onClick={handleClick} disabled={pending}>
                {pending ? "در حال افزودن..." : "افزودن به سبد"}
            </Button>

            {error && (
                <p role="alert" className="text-xs text-red-500">
                    {error}
                </p>
            )}
        </div>
    )
}
