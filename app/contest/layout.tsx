import { privateMetadata } from "@/lib/seo"

export const metadata = privateMetadata("مسابقه کتاب صوتی", "مشاهده شرایط مسابقه فعال و ثبت پاسخ‌ها در باشگاه کتاب صوتی مترو.")

import Navbar from "@/components/custom/navbar"
import SiteFooter from "@/components/site-footer"
import { ReactNode } from "react"

export default function PublicLayout({ children }: { children: ReactNode }) {
    return <div className="flex min-h-screen flex-col"><Navbar /><main id="main-content" className="page-shell flex-1 py-7 sm:py-10">{children}</main><SiteFooter /></div>
}
