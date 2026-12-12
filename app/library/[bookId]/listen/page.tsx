import { Suspense } from "react"
import BookPlayer from "../../_components/book-player"
import BookPlayerSkeleton from "../../_components/listen-skeleton"

function ListenPage({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string }>
  searchParams: Promise<{ chapter?: string }>
}) {
  return (
    <Suspense fallback={<BookPlayerSkeleton />}>
      <BookPlayer params={params} searchParams={searchParams} />
    </Suspense>
  )
}

export default ListenPage