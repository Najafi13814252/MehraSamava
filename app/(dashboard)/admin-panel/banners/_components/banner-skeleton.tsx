
function BannerCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-lg border border-gray-middle bg-white animate-pulse">
            {/* Banner Image */}
            <div className="aspect-3/1 w-full bg-gray-200" />

            {/* Banner Information */}
            <div className="flex items-center justify-between p-3">
                <div className="space-y-2">
                    <div className="h-4 w-28 rounded bg-gray-200" />
                    <div className="h-5 w-16 rounded-full bg-gray-200" />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                    <div className="size-8 rounded-md bg-gray-200" />
                    <div className="size-8 rounded-md bg-gray-200" />
                </div>
            </div>
        </div>
    );
}

export default function BannersSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            {/* Page Header */}
            <div className="space-y-2">
                <div className="h-6 w-24 rounded bg-gray-200" />
                <div className="h-4 w-52 rounded bg-gray-200" />
            </div>

            {/* Banner Form */}
            <div className="space-y-4 rounded-lg border border-gray-middle bg-white p-4">
                <div className="h-5 w-28 rounded bg-gray-200" />

                <div className="space-y-2">
                    <div className="h-4 w-20 rounded bg-gray-200" />
                    <div className="h-10 w-full rounded-md bg-gray-200" />
                </div>

                <div className="space-y-2">
                    <div className="h-4 w-24 rounded bg-gray-200" />
                    <div className="aspect-3/1 w-full rounded-md bg-gray-200" />
                </div>

                <div className="flex justify-end">
                    <div className="h-10 w-28 rounded-md bg-gray-200" />
                </div>
            </div>

            {/* Banners Grid */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <BannerCardSkeleton key={index} />
                ))}
            </div>
        </div>
    );
}
