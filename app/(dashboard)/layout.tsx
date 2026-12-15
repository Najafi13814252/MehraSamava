import { privateMetadata } from "@/lib/seo"

export const metadata = privateMetadata("مدیریت باشگاه", "پنل مدیریت کتاب‌ها، کاربران و مسابقه‌های باشگاه کتاب صوتی مترو.")

import { ReactNode, Suspense } from "react"
import { requireAdmin } from "@/lib/auth/admin"
import Sidebar from "./_components/sidebar"

async function AdminShell({ children }: { children: ReactNode }) {
    const admin = await requireAdmin()
    return (
        <div className="min-h-screen bg-gray-low">
            <Sidebar adminName={admin.name} />
            <main className="p-4 pt-20 lg:mr-64 lg:p-8 lg:pt-8">{children}</main>
        </div>
    )
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense>
            <AdminShell>{children}</AdminShell>
        </Suspense>
    )
}
