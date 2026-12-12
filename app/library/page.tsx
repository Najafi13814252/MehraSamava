import { Suspense } from "react"
import BookCard from "./_components/book-card"
import { HugeiconsIcon } from "@hugeicons/react"
import { Circle } from "@hugeicons/core-free-icons"

function LibraryPage() {
    return (
        <>
            <h1 className="text-lg font-bold mb-4 px-4">کتاب‌های صوتی</h1>

            <Suspense fallback={<BookCardSkeleton />}>
                <BookCard />
            </Suspense>
        </>
    )
}

export default LibraryPage

function BookCardSkeleton() {
    return (
        <div className="px-4">
            <div className="bg-gray-light rounded-lg flex flex-col p-2 cursor-pointer border border-gray-light hover:border-primary duration-200">
                <div>
                    <div className="bg-white w-50 aspect-3/3.5 mx-auto animate-pulse" />

                    <div className="space-y-2 pt-2">
                        <p className=" bg-whitew-12 h-2 animate-spin"></p>
                        <div className="flex items-center gap-x-2 text-sm">
                            <p className="bg-white w-10 h-2">دوره اول</p>
                            <HugeiconsIcon icon={Circle} className="fill-gray-300 text-gray-300 size-2" />
                            <p className=" bg-white w-10 h-2 animate-pulse" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}