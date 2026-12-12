function ChaptersSkeleton() {
    return (
        <section dir="rtl" className="absolute top-0 min-h-screen w-full animate-pulse bg-white">
            <div className="flex items-center gap-x-2 border-b border-gray-middle p-3">
                <div className="size-5 rounded bg-gray-light" />
                <div className="h-4 w-40 rounded bg-gray-light" />
            </div>

            <div className="flex items-center justify-between border-b border-gray-light p-4">
                <div className="space-y-4">
                    <div className="h-4 w-44 rounded bg-gray-light" />
                    <div className="h-4 w-36 rounded bg-gray-light" />
                </div>
                <div className="aspect-3/4 w-24 rounded-md bg-gray-light" />
            </div>

            <div className="divide-y divide-gray-light px-4">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-x-4 py-4">
                        <div className="size-6 rounded-full bg-gray-light" />
                        <div className="space-y-2">
                            <div className="h-4 w-28 rounded bg-gray-light" />
                            <div className="h-3 w-16 rounded bg-gray-light" />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default ChaptersSkeleton