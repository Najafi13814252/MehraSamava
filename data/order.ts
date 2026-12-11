import "server-only";

import { prisma } from "@/lib/prisma";

export async function hasPurchasedBook(userId: string, bookId: string) {
    const item = await prisma.orderItem.findFirst({
        where: { bookId, order: { userId, status: "PAID" } },
        select: { id: true },
    });

    return Boolean(item);
}