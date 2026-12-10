import { Suspense } from "react"
import BookPlayer from "../../_components/book-player"

function ListenPage({ params }: { params: Promise<{ bookId: string }> }) {
  return (
    <Suspense>
      <BookPlayer params={params}/>
    </Suspense>
  )
}

export default ListenPage