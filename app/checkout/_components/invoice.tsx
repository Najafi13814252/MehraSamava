// app/checkout/_components/invoice.tsx
import Image from "next/image"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/session"
import { getCartItems } from "@/data/cart"
import CheckoutForm from "./checkout-form"

async function Invoice() {
    const user = await getCurrentUser()
    if (!user) redirect("/login")

    const { items, total } = await getCartItems(user.id)
    if (items.length === 0) redirect("/cart")

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border border-gray-middle p-3">
                <div className="space-y-2 text-sm">
                    <p className="text-foreground-2">قابل پرداخت</p>
                    <p className="font-bold">{total.toLocaleString("fa-IR")} تومان</p>
                </div>
                <div className="flex -space-x-reverse -space-x-8">
                    {items.slice(0, 3).map((i) => (
                        <div key={i.bookId} className="relative aspect-3/4 w-12 shrink-0">
                            <Image src={i.imageUrl} alt={i.title} fill className="rounded-md border border-white object-cover" />
                        </div>
                    ))}
                </div>
            </div>

            <CheckoutForm />
        </div>
    )
}

export default Invoice