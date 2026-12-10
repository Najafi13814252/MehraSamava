import "server-only"
import { prisma } from "@/lib/prisma"

export async function assertCanParticipate(userId: string, contestId: string) {
    const contest = await prisma.contest.findUnique({ where: { id: contestId } })
    const now = new Date()

    if (!contest || !contest.isActive || now < contest.startsAt || now > contest.endsAt) {
        throw new Error("این مسابقه فعال نیست.")
    }

    const owned = await prisma.orderItem.findFirst({
        where: { bookId: contest.bookId, order: { userId, status: "PAID" } },
        select: { id: true },
    })
    if (!owned) throw new Error("برای شرکت در مسابقه باید کتاب را خریده باشید.")

    return contest
}