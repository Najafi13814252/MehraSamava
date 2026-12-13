import { ArrowRight02Icon, GiftIcon, Logout } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"

function SkeletonBox({ className = "" }: { className?: string }) {
    return (
        <div
            className={`animate-pulse rounded-md bg-gray-200 ${className}`}
        />
    )
}

function UserProfileSkeleton() {
    return (
        <section className="divide-y divide-gray-light">
            {/* Header */}
            <div className="flex items-center gap-x-2 py-4">
                <Link href="/library">
                    <HugeiconsIcon
                        icon={ArrowRight02Icon}
                        className="size-5"
                    />
                </Link>
                <h3 className="font-bold">حساب کاربری</h3>
            </div>

            {/* User information */}
            <div className="flex items-center gap-x-2 py-4">
                <SkeletonBox className="h-5 w-28" />
                <SkeletonBox className="size-2 rounded-full" />
                <SkeletonBox className="h-4 w-32" />
            </div>

            {/* Prizes */}
            <div className="py-4">
                <div className="mb-4 flex items-center gap-x-2">
                    <HugeiconsIcon icon={GiftIcon} className="size-5" />
                    <span>جوایز من</span>
                </div>

                <div className="space-y-3">
                    {Array.from({ length: 2 }).map((_, index) => (
                        <div
                            key={index}
                            className="space-y-2 rounded-lg border border-gray-light p-3"
                        >
                            <SkeletonBox className="h-5 w-2/5" />
                            <SkeletonBox className="h-4 w-3/5" />
                            <SkeletonBox className="h-3 w-2/5" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Payments */}
            <div className="py-4">
                <span>تاریخچه پرداخت‌ها</span>

                <div className="space-y-3 pt-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div
                            key={index}
                            className="space-y-3 rounded-lg border border-gray-light p-3"
                        >
                            <div className="flex justify-between gap-2">
                                <SkeletonBox className="h-5 w-28" />
                                <SkeletonBox className="h-4 w-20" />
                            </div>

                            <div className="flex justify-between gap-2">
                                <SkeletonBox className="h-3 w-24" />
                                <SkeletonBox className="h-3 w-28" />
                            </div>

                            <SkeletonBox className="h-3 w-36" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Logout */}
            <div className="flex items-center gap-x-2 py-4 text-primary">
                <HugeiconsIcon icon={Logout} className="size-5" />
                <SkeletonBox className="h-4 w-20" />
            </div>
        </section>
    )
}

export default UserProfileSkeleton
