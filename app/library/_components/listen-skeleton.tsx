
function BookPlayerSkeleton() {
    return (
        <section
            dir="rtl"
            className="absolute top-0 bg-white w-full min-h-screen animate-pulse"
        >
            {/* Header */}
            <div className="flex items-center gap-x-2 p-3 border-b border-gray-middle">
                <div className="size-5 rounded bg-gray-light" />
                <div className="h-4 w-40 rounded bg-gray-light" />
            </div>

            <div className="mt-4 flex flex-col items-center gap-y-8">
                {/* Book Image */}
                <div className="relative w-50 aspect-2/2.5 mx-auto">
                    <div className="w-full h-full rounded-md bg-gray-light" />
                </div>

                {/* Playlist Name */}
                <div className="h-4 w-32 rounded bg-gray-light" />

                {/* Audio Player */}
                <div className="w-full px-4 space-y-5">
                    {/* Progress */}
                    <div className="space-y-2">
                        <div className="h-2 w-full rounded-full bg-gray-light" />
                        <div className="flex justify-between">
                            <div className="h-3 w-10 rounded bg-gray-light" />
                            <div className="h-3 w-10 rounded bg-gray-light" />
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center justify-center gap-x-8">
                        <div className="size-8 rounded-full bg-gray-light" />
                        <div className="size-12 rounded-full bg-gray-light" />
                        <div className="size-8 rounded-full bg-gray-light" />
                    </div>
                </div>

                {/* Contest */}
                <div className="bg-primary/10 rounded-lg p-3 space-y-4 m-4 w-[calc(100%-2rem)]">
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
        </section>
    )
}

export default BookPlayerSkeleton
