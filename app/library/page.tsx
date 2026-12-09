import { Suspense } from "react"
import BookCard from "./_components/book-card"

function LibraryPage() {
    return (
        <>
            <h1 className="text-xl font-bold mb-4">کتاب‌های صوتی</h1>

            <Suspense fallback={<p className="text-red-500 text-2xl">Loading...</p>}>
                <BookCard />
            </Suspense>
        </>
    )
}

export default LibraryPage