import { ArrowRight } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { ReactNode } from "react";

export default function RegisterLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex items-center justify-center h-screen">
            <Link href="/" className="flex items-center gap-x-2 text-primary absolute top-10 right-10">
            <HugeiconsIcon icon={ArrowRight} className="size-5"/>
                بازگشت به صفحه اصلی
            </Link>

            <main>
                {children}
            </main>
        </div>
    )
}