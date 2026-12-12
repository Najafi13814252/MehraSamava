"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth/session"
import { hasPurchasedBook } from "@/data/order"

export async function addToCart(bookId: string) {
    const user = await getCurrentUser()
    if (!user) return { ok: false as const, message: "ابتدا وارد حساب کاربری شوید." }

    const book = await prisma.book.findUnique({ where: { id: bookId }, select: { id: true } })
    if (!book) return { ok: false as const, message: "کتاب پیدا نشد." }

    if (await hasPurchasedBook(user.id, bookId)) {
        return { ok: false as const, message: "این کتاب را قبلاً خریده‌اید." }
    }

    await prisma.cartItem.upsert({
        where: { userId_bookId: { userId: user.id, bookId } },
        create: { userId: user.id, bookId },
        update: {},
    })

    revalidatePath("/cart")
    return { ok: true as const }
}

export async function removeFromCart(bookId: string) {
    const user = await getCurrentUser()
    if (!user) return { ok: false as const, message: "ابتدا وارد شوید." }

    await prisma.cartItem.deleteMany({ where: { userId: user.id, bookId } })

    revalidatePath("/cart")
    return { ok: true as const }
}