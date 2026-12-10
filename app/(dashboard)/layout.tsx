import { ReactNode } from "react"
import { requireAdmin } from "@/lib/auth/admin"
import Sidebar from "./_components/sidebar"

export default async function DashboardLayout({ children }: { children: ReactNode }) {
    const admin = await requireAdmin()

    return (
        <div className="min-h-screen bg-gray-light">
            <Sidebar adminName={admin.name} />
            <main className="lg:mr-64 p-4 lg:p-8">{children}</main>
        </div>
    )
}