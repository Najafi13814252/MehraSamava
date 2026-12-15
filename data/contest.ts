import "server-only"

import { cacheLife, cacheTag, io } from "next/cache"

import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth/session"

async function getCachedActiveContests() {
    "use cache"

    cacheLife("minutes")
    cacheTag("contests")

    return prisma.contest.findMany({
        where: {
            isActive: true,
        },
        orderBy: {
            startsAt: "desc",
        },
        select: {
            id: true,
            title: true,
            description: true,
            startsAt: true,
            endsAt: true,
            bookId: true,
            minScore: true,
            book: { select: { title: true } },
            prizes: { select: { title: true, quantity: true }, orderBy: { position: "asc" } },
            questions: {
                orderBy: {
                    position: "asc",
                },
                select: {
                    id: true,
                    text: true,
                    options: true,
                },
            },
        },
    })
}

export async function getContestPageData() {
    const contests = await getCachedActiveContests()

    // زمان جاری باید در زمان درخواست محاسبه شود.
    await io()

    const now = new Date()

    const contest = contests.find(
        (item) =>
            item.startsAt <= now &&
            item.endsAt >= now
    ) ?? null

    if (!contest) {
        return {
            contest: null,
            entryMode: null,
            voiceStatus: null,
        }
    }

    const user = await getCurrentUser()

    if (!user) {
        return {
            contest,
            entryMode: null,
            voiceStatus: null,
        }
    }

    const entry = await prisma.contestEntry.findUnique({
        where: {
            contestId_userId: {
                contestId: contest.id,
                userId: user.id,
            },
        },
        select: {
            voiceUrl: true,
            voiceStatus: true,
            quizAt: true,
        },
    })

    const entryMode: "audio" | "questions" | null =
        entry?.voiceUrl
            ? "audio"
            : entry?.quizAt
                ? "questions"
                : null

    return {
        contest,
        entryMode,
        voiceStatus: entry?.voiceStatus ?? null,
    }
}
