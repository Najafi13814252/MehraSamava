import { privateMetadata } from "@/lib/seo"

export const metadata = privateMetadata("پرداخت کتاب صوتی", "تکمیل و پیگیری وضعیت پرداخت خرید کتاب صوتی در خط صوتی.")

import Navbar from "@/components/custom/navbar"
import SiteFooter from "@/components/site-footer"
import { ReactNode } from "react"

export default function PublicLayout({ children }: { children: ReactNode }) {
    return <div className="flex min-h-screen flex-col"><Navbar /><main id="main-content" className="page-shell flex-1 py-7 sm:py-10">{children}</main><SiteFooter /></div>
}
