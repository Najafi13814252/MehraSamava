import { privateMetadata } from "@/lib/seo"

export const metadata = privateMetadata("ورود و ثبت‌نام", "ورود به باشگاه کتاب صوتی مترو با شماره همراه و کد تأیید.")

import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { ReactNode } from "react";

export default function RegisterLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex flex-col">
            <Link href="/" className="flex items-center gap-x-2 p-3 font-medium text-sm border-b border-gray-middle">
                <HugeiconsIcon icon={ArrowRight02Icon} className="size-5" />
                بازگشت به خانه
            </Link>

            <main id="main-content" className="page-shell">
                {children}
            </main>
        </div>
    )
}
