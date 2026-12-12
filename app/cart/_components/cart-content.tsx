import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/session"
import { getCartItems } from "@/data/cart"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/cn"
import RemoveButton from "./remove-button"

const fa = (n: number) => n.toLocaleString("fa-IR")

export default async function CartContent() {
    const user = await getCurrentUser()
    if (!user) redirect("/login")

    const { items, total } = await getCartItems(user.id)

    if (items.length === 0) {
        return (
            <div className="space-y-4 py-10 text-center">
                <p className="text-sm text-foreground-2">سبد خرید شما خالی است.</p>
                <Link href="/library" className="text-primary text-sm">مشاهده کتاب‌ها</Link>
            </div>
        )
    }

    return (
        <>
            <ul className="divide-y divide-gray-light">
                {items.map((item) => (
                    <li key={item.bookId} className="flex items-center gap-x-3 py-4">
                        <div className="relative aspect-3/4 w-20 shrink-0">
                            <Image src={item.imageUrl} alt={item.title} fill className="rounded-md object-cover" />
                        </div>

                        <div className="flex-1 space-y-2 text-sm">
                            <p className="font-medium">{item.title}</p>
                            <p className="text-xs text-foreground-2">نویسنده {item.author}</p>
                            <p className="font-bold">{fa(item.unitPrice)} تومان</p>
                        </div>

                        <RemoveButton bookId={item.bookId} />
                    </li>
                ))}
            </ul>

            <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-light p-3 text-sm">
                <span className="text-foreground-2">قابل پرداخت</span>
                <span className="font-bold">{fa(total)} تومان</span>
            </div>

            <div className="absolute bottom-0 right-0 w-full p-4">
                <Button size="lg" className="w-full py-3 text-center">
                    <Link href="/checkout">
                        انتخاب روش پرداخت
                    </Link>
                </Button>
            </div>
        </>
    )
}