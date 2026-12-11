import Image from "next/image"
import { notFound, redirect } from "next/navigation"

import { getBookById } from "@/data/book"
import { hasPurchasedBook } from "@/data/order"
import { getCurrentUser } from "@/lib/auth/session"
import CheckoutForm from "./checkout-form"


// TODO: مدت زمان در مدل Book نیست؛ بهتر است فیلد duration (ثانیه) اضافه شود
const BOOK_DURATION_SECONDS = 2 * 3600 + 32 * 60

function formatDuration(seconds: number) {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    return `${hours.toLocaleString("fa-IR")} ساعت و ${minutes.toLocaleString("fa-IR")} دقیقه`
}

async function Invoice({ params }: { params: Promise<{ bookId: string }> }) {
    const { bookId } = await params

    const user = await getCurrentUser()
    if (!user) redirect("/login")

    const book = await getBookById(bookId)
    if (!book) notFound()

    if (await hasPurchasedBook(user.id, book.id)) {
        redirect(`/library/${book.id}/listen`)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between gap-x-4">
                <div className="space-y-4 pt-4 text-sm">
                    <p>
                        <span className="text-foreground-2">نویسنده </span>
                        <span className="font-medium">{book.author}</span>
                    </p>
                    <p>
                        <span className="text-foreground-2">مدت زمان </span>
                        <span className="font-medium">{formatDuration(BOOK_DURATION_SECONDS)}</span>
                    </p>
                </div>

                <div className="relative aspect-3/4 w-24 shrink-0">
                    <Image src={book.imageUrl} fill alt={book.title} className="rounded-md object-cover" />
                </div>
            </div>

            <CheckoutForm bookId={book.id} />
        </div>
    )
}

export default Invoice