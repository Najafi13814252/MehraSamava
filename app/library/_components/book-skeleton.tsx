
function BookDetailsSkeleton() {
    return (
        <section
            dir="rtl"
            className="relative space-y-6 pb-60 px-4 animate-pulse"
        >
            {/* Breadcrumb */}
            <div className="flex items-center gap-x-2">
                <div className="h-3 w-20 rounded bg-gray-light" />
                <div className="size-3 rounded-full bg-gray-light" />
                <div className="h-3 w-32 rounded bg-gray-light" />
            </div>

            {/* Image */}
            <div className="relative w-50 aspect-3/3.5 mx-auto">
                <div className="w-full h-full rounded-md bg-gray-light" />
            </div>

            <div className="space-y-4 w-full">
                {/* Title */}
                <div className="flex items-center justify-between">
                    <div className="h-6 w-40 rounded bg-gray-light" />
                    <div className="h-4 w-16 rounded bg-gray-light" />
                </div>

                {/* Description */}
                <div className="space-y-2">
                    <div className="h-4 w-full rounded bg-gray-light" />
                    <div className="h-4 w-5/6 rounded bg-gray-light" />
                    <div className="h-4 w-2/3 rounded bg-gray-light" />
                </div>

                {/* Details */}
                <div className="space-y-3">
                    <div className="h-5 w-28 rounded bg-gray-light" />

                    <ul className="divide-y-2 divide-gray-light">
                        {[1, 2, 3, 4, 5].map((item) => (
                            <li key={item} className="flex items-center gap-x-2 py-4">
                                <div className="h-4 w-16 rounded bg-gray-light" />
                                <div className="h-5 w-28 rounded bg-gray-light" />
                            </li>
                        ))}
                    </ul>
                </div>

                {/* About Book */}
                <div className="space-y-3">
                    <div className="h-5 w-24 rounded bg-gray-light" />

                    <div className="space-y-2">
                        <div className="h-4 w-full rounded bg-gray-light" />
                        <div className="h-4 w-full rounded bg-gray-light" />
                        <div className="h-4 w-4/5 rounded bg-gray-light" />
                        <div className="h-4 w-2/3 rounded bg-gray-light" />
                    </div>
                </div>

                {/* Audio */}
                <div className="h-17 w-full rounded-lg bg-gray-light" />

                {/* Contest */}
                <div className="rounded-lg bg-gray-light/50 p-3 space-y-4">
                    <div className="flex items-center gap-x-2">
                        <div className="size-9 rounded-full bg-gray-light" />
                        <div className="h-5 w-40 rounded bg-gray-light" />
                    </div>

                    <div className="space-y-2">
                        <div className="h-4 w-full rounded bg-gray-light" />
                        <div className="h-4 w-full rounded bg-gray-light" />
                        <div className="h-4 w-3/4 rounded bg-gray-light" />
                    </div>

                    <div className="h-10 w-32 rounded-md bg-gray-light" />
                </div>
            </div>

            {/* Price */}
            <div className="absolute bottom-0 right-0 flex items-center justify-between w-full px-4 py-3 border-t border-t-gray-middle bg-background">
                <div className="space-y-2">
                    <div className="h-3 w-20 rounded bg-gray-light" />
                    <div className="h-5 w-28 rounded bg-gray-light" />
                </div>

                <div className="h-11 w-24 rounded-md bg-gray-light" />
            </div>
        </section>
    )
}

export default BookDetailsSkeleton
