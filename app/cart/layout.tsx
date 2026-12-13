import { ArrowRight02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { ReactNode } from "react"

export default function CartLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col">
            <div className="flex items-center gap-x-2 border-b border-gray-middle p-3 text-sm font-bold">
                <Link href="/library">
                <HugeiconsIcon icon={ArrowRight02Icon} className="size-5"/>
                </Link>
                <header className="">سبد خرید</header>
            </div>
            <main className="flex-1 px-4 pb-28 pt-4">{children}</main>
        </div>
    )
}