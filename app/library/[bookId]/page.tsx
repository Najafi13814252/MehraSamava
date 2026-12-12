import { Suspense } from "react"
import BookDetails from "../_components/book-details"
import BookDetailsSkeleton from "../_components/book-skeleton"

function Book({ params }: { params: Promise<{ bookId: string }> }) {

  return (
    <div>
      <Suspense fallback={<BookDetailsSkeleton />}>
        <BookDetails params={params} />
      </Suspense>
    </div>
  )
}

export default Book

