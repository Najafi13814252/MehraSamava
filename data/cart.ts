import "server-only"
import { prisma } from "@/lib/prisma"
import { getFinalPrice } from "@/lib/payment/pricing"

// Checkout must always read current prices and publication status.
export async function getCartItems(userId: string) {
    const [rows, purchased] = await Promise.all([
        prisma.cartItem.findMany({
            where: { userId, book: { isPublished: true } },
            orderBy: { createdAt: "desc" },
            include: {
                book: {
                    select: { id: true, title: true, author: true, imageUrl: true, price: true, discount: true },
                },
            },
        }),
        prisma.orderItem.findMany({
            where: { order: { userId, status: "PAID" } },
            select: { bookId: true },
        }),
    ])

    const owned = new Set(purchased.map((p) => p.bookId))

    const items = rows
        .filter((r) => !owned.has(r.bookId)) // کتاب خریداری‌شده نباید در سبد بماند
        .map((r) => ({
            bookId: r.bookId,
            title: r.book.title,
            author: r.book.author,
            imageUrl: r.book.imageUrl,
            price: r.book.price,
            discount: r.book.discount,
            unitPrice: getFinalPrice(r.book), // تومان
        }))

    return { items, total: items.reduce((s, i) => s + i.unitPrice, 0) }
}

export async function getCartCount(userId: string) {
    return prisma.cartItem.count({ where: { userId } })
}

export async function isInCart(userId: string, bookId: string) {
    const item = await prisma.cartItem.findUnique({
        where: { userId_bookId: { userId, bookId } },
        select: { id: true },
    })
    return Boolean(item)
}