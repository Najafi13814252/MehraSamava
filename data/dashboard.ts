import "server-only"

import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"

const DAY = 24 * 60 * 60 * 1000

export async function getStats() {
    await requireAdmin()
    const now = new Date()

    const [users, newUsers, revenue, sold, activeContests] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { createdAt: { gte: new Date(now.getTime() - 7 * DAY) } } }),
        prisma.order.aggregate({
            where: { status: "PAID" },
            _sum: { amount: true },
            _count: true,
        }),
        prisma.orderItem.aggregate({
            where: { order: { status: "PAID" } },
            _sum: { quantity: true },
        }),
        prisma.contest.count({
            where: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } },
        }),
    ])

    return {
        users,
        newUsers,
        revenue: revenue._sum.amount ?? 0,
        paidOrders: revenue._count,
        booksSold: sold._sum.quantity ?? 0,
        activeContests,
    }
}

export async function getAttention() {
    await requireAdmin()
    const now = new Date()

    const [unknownPayments, pendingVoices, endedContests] = await Promise.all([
        prisma.payment.count({ where: { status: "UNKNOWN" } }),
        prisma.contestEntry.count({ where: { voiceStatus: "PENDING" } }),
        prisma.contest.findMany({
            where: { isActive: true, endsAt: { lt: now } },
            select: {
                id: true,
                title: true,
                prizes: { select: { quantity: true } },
                _count: { select: { winners: true } },
            },
        }),
    ])

    const undrawn = endedContests.filter(
        (c) => c._count.winners < c.prizes.reduce((s, p) => s + p.quantity, 0)
    )

    return { unknownPayments, pendingVoices, undrawn }
}

export async function getSalesSeries(days = 14) {
    await requireAdmin()

    const since = new Date(Date.now() - days * DAY)
    const orders = await prisma.order.findMany({
        where: { status: "PAID", paidAt: { gte: since } },
        select: { amount: true, paidAt: true },
    })

    // گروه‌بندی بر اساس روز به وقت تهران
    const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Tehran" })

    const buckets = new Map<string, { amount: number; count: number }>()
    for (let i = days - 1; i >= 0; i--) {
        buckets.set(dayKey(new Date(Date.now() - i * DAY)), { amount: 0, count: 0 })
    }

    for (const o of orders) {
        const bucket = buckets.get(dayKey(o.paidAt!))
        if (bucket) {
            bucket.amount += o.amount
            bucket.count += 1
        }
    }

    return [...buckets].map(([date, v]) => ({
        label: new Date(`${date}T12:00:00Z`).toLocaleDateString("fa-IR", {
            month: "numeric",
            day: "numeric",
            timeZone: "UTC",
        }),
        ...v,
    }))
}

export async function getTopBooks() {
    await requireAdmin()

    const rows = await prisma.orderItem.groupBy({
        by: ["bookId"],
        where: { order: { status: "PAID" } },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
    })

    const books = await prisma.book.findMany({
        where: { id: { in: rows.map((r) => r.bookId) } },
        select: { id: true, title: true, imageUrl: true },
    })

    return rows.flatMap((r) => {
        const book = books.find((b) => b.id === r.bookId)
        return book ? [{ ...book, sold: r._sum.quantity ?? 0 }] : []
    })
}

export async function getRecentOrders() {
    await requireAdmin()

    return prisma.order.findMany({
        where: { status: "PAID" },
        orderBy: { paidAt: "desc" },
        take: 6,
        include: {
            user: { select: { name: true, mobile: true } },
            items: { select: { title: true } },
        },
    })
}