import { Suspense } from "react"
import ChaptersSkeleton from "./_components/chapters-skeleton"
import ChaptersList from "./_components/chapters-list"


function ChaptersPage({
    params,
    searchParams,
}: {
    params: Promise<{ bookId: string }>
    searchParams: Promise<{ current?: string }>
}) {
    return (
        <Suspense fallback={<ChaptersSkeleton />}>
            <ChaptersList params={params} searchParams={searchParams} />
        </Suspense>
    )
}

export default ChaptersPage