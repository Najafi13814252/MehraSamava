
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

function PaymentSkeleton() {
    return (
        <div className="animate-pulse rounded-xl border border-gray-light p-4">
            <div className="flex justify-between gap-3">
                <div className="h-5 w-28 rounded bg-gray-200" />
                <div className="h-4 w-20 rounded bg-gray-200" />
            </div>

            <div className="mt-4 flex justify-between gap-3">
                <div className="h-3 w-24 rounded bg-gray-200" />
                <div className="h-3 w-28 rounded bg-gray-200" />
            </div>

            <div className="mt-4 border-t border-gray-light pt-3">
                <div className="h-3 w-36 rounded bg-gray-200" />
            </div>
        </div>
    );
}

export default function UserPaymentSkeleton() {
    return (
        <section className="pb-10 animate-pulse">
            <div className="flex items-center gap-2 py-5">
                <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    className="size-5 text-gray-300"
                />
                <div className="h-5 w-36 rounded bg-gray-200" />
            </div>

            <div className="mb-5 flex justify-between">
                <div className="h-4 w-40 rounded bg-gray-200" />
                <div className="h-4 w-14 rounded bg-gray-200" />
            </div>

            <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                    <PaymentSkeleton key={index} />
                ))}
            </div>
        </section>
    );
}
