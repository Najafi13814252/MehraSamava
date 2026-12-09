import { Suspense } from "react"
import BookDetails from "../_components/book-details"

function Book({ params }: { params: Promise<{ bookId: string }> }) {

  return (
    <div>
      <Suspense fallback={<p className="text-2xl text-blue-500">Loading...</p>}>
        <BookDetails params={params} />
      </Suspense>
    </div>
  )
}

export default Book

