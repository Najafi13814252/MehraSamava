import "server-only"

import type { Prisma } from "@/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import { getCurrentUser } from "@/lib/auth/session"

export const PAGE_SIZE = 20

export async function getUsers({ q, page }: { q: string; page: number }) {
    await requireAdmin()

    const where: Prisma.UserWhereInput = q
        ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { mobile: { contains: q } }] }
        : {}

    const [total, users] = await Promise.all([
        prisma.user.count({ where }),
        prisma.user.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
            include: { orders: { select: { status: true, amount: true } } },
        }),
    ])

    return { total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)), users }
}

export async function getUserDetail(id: string) {
    await requireAdmin()

    return prisma.user.findUnique({
        where: { id },
        include: {
            orders: {
                orderBy: { createdAt: "desc" },
                include: {
                    items: { select: { title: true } },
                    payments: { orderBy: { createdAt: "desc" } },
                },
            },
        },
    })
}

export async function getProfileData() {
    "use cache: private"
    const user = await getCurrentUser();

    if (!user) {
        return null;
    }

    const winners = await prisma.winner.findMany({
        where: {
            userId: user.id,
        },
        include: {
            prize: {
                select: {
                    title: true,
                },
            },
            contest: {
                select: {
                    title: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    })

    return {
        user,
        winners,
    };
}


export async function getMyLibraryBooks() {
    "use cache: private"
    const user = await getCurrentUser();

    if (!user) {
        return null;
    }

    return prisma.book.findMany({
        where: {
            orderItems: {
                some: {
                    order: {
                        userId: user.id,
                        status: "PAID",
                    },
                },
            },
        },
        select: {
            id: true,
            title: true,
            imageUrl: true,
            author: true,
            durationSec: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

export async function getMyPayments() {
    "use private: private"
    const user = await getCurrentUser();

    if (!user) {
        return null;
    }

    return prisma.payment.findMany({
        where: {
            order: {
                userId: user.id,
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}
