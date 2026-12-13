import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

function BookSkeleton() {
    return (
        <div className="rounded-xl border border-gray-light p-2 animate-pulse">
            {/* Book Cover */}
            <div className="aspect-3/3.5 w-full rounded-lg bg-gray-200" />

            {/* Book Information */}
            <div className="space-y-3 pt-3">
                <div className="h-4 w-4/5 rounded bg-gray-200" />
                <div className="h-3 w-2/3 rounded bg-gray-200" />

                <div className="flex items-center gap-2 pt-1">
                    <div className="size-4 rounded-full bg-gray-200" />
                    <div className="h-3 w-1/2 rounded bg-gray-200" />
                </div>
            </div>
        </div>
    );
}

export default function LibrarySkeleton() {
    return (
        <section className="pb-10">
            {/* Header */}
            <div className="flex items-center gap-2 py-5">
                <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    className="size-5 text-gray-300"
                />

                <div className="h-5 w-28 rounded bg-gray-200 animate-pulse" />
            </div>

            {/* Description and Count */}
            <div className="mb-5 flex items-center justify-between">
                <div className="h-4 w-40 rounded bg-gray-200 animate-pulse" />
                <div className="h-4 w-14 rounded bg-gray-200 animate-pulse" />
            </div>

            {/* Books Grid */}
            <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <BookSkeleton key={index} />
                ))}
            </div>
        </section>
    );
}
