import { getBooks } from "@/data/book"
import { connection } from "next/server"
import BookTile from "@/components/book-tile"
import EmptyState from "@/components/feedback/empty-state"

export default async function BookCard() {
    await connection()
    const books = await getBooks()
    if (!books.length) return <EmptyState title="کتاب‌های دورهٔ بعد در راه‌اند" description="هنوز کتابی منتشر نشده است. اگر قبلاً خرید کرده‌اید، کتابخانه شخصی‌تان همچنان در دسترس است." href="/profile/my-library" action="رفتن به کتابخانه من" />
    return <div className="book-grid">{books.map(book => <BookTile key={book.id} book={book} />)}</div>
}
