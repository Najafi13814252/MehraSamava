import 'server-only'

import { prisma } from '@/lib/prisma'

export async function getBooks() {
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
    const book = await prisma.book.findUnique({
        where: {
            id: bookId
        }
    })

    return book
}

export async function getAudiobook(bookId: string) {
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