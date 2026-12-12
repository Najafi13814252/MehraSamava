import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth/session"
import { fileResponse } from "@/lib/file-response"
import { resolveKey } from "@/lib/storage"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ message: "ابتدا وارد شوید." }, { status: 401 })

    const chapter = await prisma.chapter.findUnique({ where: { id } })
    if (!chapter) return NextResponse.json({ message: "فصل یافت نشد." }, { status: 404 })

    const owned =
        user.role === "ADMIN" ||
        (await prisma.orderItem.findFirst({
            where: { bookId: chapter.bookId, order: { userId: user.id, status: "PAID" } },
            select: { id: true },
        }))

    if (!owned) return NextResponse.json({ message: "این کتاب را خریداری نکرده‌اید." }, { status: 403 })

    const fullPath = resolveKey(chapter.audioKey)
    if (!fullPath) return NextResponse.json({ message: "فایل صوتی یافت نشد." }, { status: 404 })

    return fileResponse(request, fullPath, "private, max-age=3600")
}