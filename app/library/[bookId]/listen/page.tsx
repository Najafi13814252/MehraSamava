import { Suspense } from "react"
import BookPlayer from "../../_components/book-player"
import BookPlayerSkeleton from "../../_components/listen-skeleton"

function ListenPage({ params }: { params: Promise<{ bookId: string }> }) {
  return (
    <Suspense fallback={<BookPlayerSkeleton />}>
      <BookPlayer params={params}/>
    </Suspense>
  )
}

export default ListenPage