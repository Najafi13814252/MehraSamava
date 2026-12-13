function SkeletonBox({ className = "" }: { className?: string }) {
    return (
        <div
            className={`animate-pulse rounded-md bg-gray-200 ${className}`}
        />
    )
}

function ContestHandlerSkeleton() {
    return (
        <>
            {/* Page Header */}
            <div className="flex items-center justify-between gap-4 py-4">
                <div className="space-y-2">
                    <SkeletonBox className="h-6 w-28" />
                    <SkeletonBox className="h-4 w-56" />
                </div>

                <SkeletonBox className="h-10 w-28 rounded-md" />
            </div>

            {/* Data Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    {/* Table Header */}
                    <thead>
                        <tr className="border-b border-gray-light">
                            {Array.from({ length: 7 }).map((_, index) => (
                                <th key={index} className="px-4 py-3 text-right">
                                    <SkeletonBox className="h-4 w-14" />
                                </th>
                            ))}
                        </tr>
                    </thead>

                    {/* Table Body */}
                    <tbody className="divide-y divide-gray-light">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <tr key={index}>
                                {/* Book */}
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-x-3">
                                        <SkeletonBox className="size-12 shrink-0 rounded-md" />

                                        <div className="space-y-2">
                                            <SkeletonBox className="h-4 w-28" />
                                            <SkeletonBox className="h-3 w-16" />
                                        </div>
                                    </div>
                                </td>

                                {/* Price */}
                                <td className="px-4 py-3">
                                    <SkeletonBox className="h-4 w-20" />
                                </td>

                                {/* Discount */}
                                <td className="px-4 py-3">
                                    <SkeletonBox className="h-4 w-10" />
                                </td>

                                {/* Chapters */}
                                <td className="px-4 py-3">
                                    <SkeletonBox className="h-4 w-20" />
                                </td>

                                {/* Sales */}
                                <td className="px-4 py-3">
                                    <SkeletonBox className="h-4 w-10" />
                                </td>

                                {/* Status */}
                                <td className="px-4 py-3">
                                    <SkeletonBox className="h-6 w-20 rounded-full" />
                                </td>

                                {/* Actions */}
                                <td className="px-4 py-3">
                                    <SkeletonBox className="size-8 rounded-md" />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    )
}

export default ContestHandlerSkeleton
