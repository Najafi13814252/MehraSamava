import { ReactNode, Suspense } from "react"
import { requireAdmin } from "@/lib/auth/admin"
import Sidebar from "./_components/sidebar"

async function AdminShell({ children }: { children: ReactNode }) {
    const admin = await requireAdmin()
    return (
        <div className="min-h-screen bg-gray-low">
            <Sidebar adminName={admin.name} />
            <main className="lg:mr-64 p-4 lg:p-8">{children}</main>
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