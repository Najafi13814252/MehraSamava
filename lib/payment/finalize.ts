// lib/payment/finalize.ts
import "server-only"
import type { Prisma } from "@/generated/prisma/client"

export async function markOrderPaid(tx: Prisma.TransactionClient, orderId: string, paidAt: Date) {
    const order = await tx.order.update({
        where: { id: orderId },
        data: { status: "PAID", paidAt },
        select: { userId: true, items: { select: { bookId: true } } },
    })

    await tx.cartItem.deleteMany({
        where: { userId: order.userId, bookId: { in: order.items.map((i) => i.bookId) } },
    })
}