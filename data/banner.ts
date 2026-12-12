import "server-only"

import { prisma } from "@/lib/prisma"

export async function getActiveBanners() {
    "use cache"
    const banners = await prisma.banner.findMany({
        where: {
            isActive: true,
        },
        orderBy: [
            { position: "asc" },
            { createdAt: "desc" },
        ],
        select: {
            id: true,
            title: true,
            imageUrl: true,
            link: true,
        },
    })

    return banners
}
