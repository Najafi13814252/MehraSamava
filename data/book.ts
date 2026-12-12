import 'server-only'

import { prisma } from '@/lib/prisma'
import { cacheLife, cacheTag } from 'next/cache'

export async function getBooks() {
    "use cache"
    const books = await prisma.book.findMany({
        select: {
            id: true,
            imageUrl: true,
            title: true,
            discount: true
        }
    })

    return books
}

export async function getBookById(bookId: string) {
    "use cache"
    const book = await prisma.book.findUnique({
        where: {
            id: bookId
        }
    })

    return book
}

export async function getAudiobook(bookId: string) {
    "use cache"
    const audioBook = await prisma.book.findUnique({
        where: {
            id: bookId
        },
        select: {
            title: true,
            imageUrl: true
        }
    })

    return audioBook
}
export async function getBookChapters(bookId: string) {
    "use cache"
    cacheLife("hours")
    cacheTag(`chapters:${bookId}`)

    return prisma.chapter.findMany({
        where: { bookId },
        orderBy: { position: "asc" },
        select: { id: true, title: true, duration: true },
    })
}