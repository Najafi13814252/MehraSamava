function SkeletonBox({ className = "" }: { className?: string }) {
    return (
        <div
            className={`animate-pulse rounded-md bg-gray-200 ${className}`}
        />
    )
}

function CartContentSkeleton() {
    return (
        <>
            {/* Cart items */}
            <ul className="divide-y divide-gray-light">
                {Array.from({ length: 3 }).map((_, index) => (
                    <li
                        key={index}
                        className="flex items-center gap-x-3 py-4"
                    >
                        {/* Book image */}
                        <SkeletonBox className="aspect-3/4 w-20 shrink-0" />

                        {/* Book information */}
                        <div className="flex-1 space-y-2">
                            <SkeletonBox className="h-4 w-3/4" />
                            <SkeletonBox className="h-3 w-2/5" />
                            <SkeletonBox className="h-4 w-1/2" />
                        </div>

                        {/* Remove button */}
                        <SkeletonBox className="size-8 rounded-md" />
                    </li>
                ))}
            </ul>

            {/* Total price */}
            <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-light p-3">
                <SkeletonBox className="h-4 w-20" />
                <SkeletonBox className="h-5 w-28" />
            </div>

            {/* Checkout button */}
            <div className="absolute bottom-0 right-0 w-full p-4">
                <SkeletonBox className="h-12 w-full rounded-lg" />
            </div>
        </>
    )
}

export default CartContentSkeleton
