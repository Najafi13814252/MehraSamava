import "server-only"
import { notFound } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/session"

export async function requireAdmin() {
    const user = await getCurrentUser()
    if (!user || user.role !== "ADMIN") notFound()
    return user
}