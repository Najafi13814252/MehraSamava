"use server"

import { revalidatePath, updateTag } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import { bookSchema } from "@/schemas/book"
import { deleteUploads } from "@/lib/storage"

export async function saveBook(input: unknown, bookId?: string) {
    await requireAdmin()

    const parsed = bookSchema.safeParse(input)
    if (!parsed.success) {
        return { ok: false as const, message: parsed.error.issues[0].message }
    }

    const { chapters, ...book } = parsed.data
    const durationSec = chapters.reduce((s, c) => s + c.duration, 0)
    const keysToDelete: string[] = []

    if (!bookId) {
        await prisma.book.create({
            data: {
                ...book,
                durationSec,
                chapters: {
                    create: chapters.map(({ id: _id, ...c }, i) => ({ ...c, position: i + 1 })),
                },
            },
        })
    } else {
        const existing = await prisma.book.findUnique({
            where: { id: bookId },
            include: { chapters: true },
        })
        if (!existing) return { ok: false as const, message: "کتاب یافت نشد." }

        const keepIds = chapters.flatMap((c) => (c.id ? [c.id] : []))
        const removed = existing.chapters.filter((c) => !keepIds.includes(c.id))
        keysToDelete.push(...removed.map((c) => c.audioKey))
        if (existing.imageKey && existing.imageKey !== book.imageKey) {
            keysToDelete.push(existing.imageKey)
        }

        await prisma.$transaction([
            prisma.book.update({ where: { id: bookId }, data: { ...book, durationSec } }),
            prisma.chapter.deleteMany({ where: { bookId, id: { notIn: keepIds } } }),
            ...chapters.map(({ id, ...c }, i) =>
                id
                    ? prisma.chapter.update({ where: { id }, data: { ...c, position: i + 1 } })
                    : prisma.chapter.create({ data: { ...c, bookId, position: i + 1 } })
            ),
        ])
    }

    // حذف فایل‌های بلااستفاده بعد از موفقیت تراکنش
<<<<<<< HEAD
    if (keysToDelete.length) await deleteUploads(keysToDelete)
=======
    if (keysToDelete.length) await deleteUploads(keysToDelete).catch(console.error)
>>>>>>> 219ea496608b2f9ba92a8f5fadbfa0295f274be3

    revalidatePath("/admin-panel/books")
    revalidatePath("/library")
    if (bookId) updateTag(`chapters:${bookId}`)
    return { ok: true as const }
}

export async function togglePublish(id: string, isPublished: boolean) {
    await requireAdmin()
    await prisma.book.update({ where: { id }, data: { isPublished } })
    revalidatePath("/admin-panel/books")
    revalidatePath("/library")
}

export async function deleteBook(id: string) {
    await requireAdmin()

    const sold = await prisma.orderItem.count({ where: { bookId: id } })
    if (sold > 0) {
        return { ok: false as const, message: "این کتاب سابقه‌ی خرید دارد؛ به‌جای حذف، آن را از حالت انتشار خارج کنید." }
    }

    const book = await prisma.book.findUnique({ where: { id }, include: { chapters: true } })
    if (!book) return { ok: true as const }

    await prisma.book.delete({ where: { id } })
<<<<<<< HEAD
    await deleteUploads([book.imageKey, ...book.chapters.map((c) => c.audioKey)])
=======
    await deleteUploads(
        [book.imageKey, ...book.chapters.map((c) => c.audioKey)]
    ).catch(console.error)
>>>>>>> 219ea496608b2f9ba92a8f5fadbfa0295f274be3

    revalidatePath("/admin-panel/books")
    return { ok: true as const }
}