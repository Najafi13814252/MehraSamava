import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/session"
import { getCartItems } from "@/data/cart"
import { buttonVariants } from "@/components/ui/button"
import EmptyState from "@/components/feedback/empty-state"
import RemoveButton from "./remove-button"

const fa = (n: number) => n.toLocaleString("fa-IR")

export default async function CartContent() {
    const user = await getCurrentUser()
    if (!user) redirect("/login?next=%2Fcart")

    const { items, total } = await getCartItems(user.id)

    if (items.length === 0) {
        return (
            <EmptyState title="سبد خرید شما خالی است" description="برای شروع، یک کتاب انتخاب کنید. کتاب‌های قبلی شما در کتابخانه من باقی می‌مانند." href="/library" action="مشاهده کتاب‌ها" />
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

            <div className="transaction-actions mt-6">
                    <Link href="/checkout" className={buttonVariants({size: "lg", className:"w-full text-center"})}>
                        انتخاب روش پرداخت
                    </Link>
            </div>
        </>
    )
}
