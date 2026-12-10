// app/(dashboard)/dashboard/banners/actions.ts
"use server"

import { z } from "zod"
import { UTApi } from "uploadthing/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"

const utapi = new UTApi()

const bannerSchema = z.object({
    title: z.string().trim().min(2, "عنوان را وارد کنید").max(100),
    imageUrl: z.url("تصویر آپلود نشده است"),
    imageKey: z.string().min(1),
    link: z.string().trim().optional().or(z.literal("")),
})

export async function createBanner(input: unknown) {
    await requireAdmin()

    const parsed = bannerSchema.safeParse(input)
    if (!parsed.success) {
        return { ok: false as const, message: parsed.error.issues[0].message }
    }

    const last = await prisma.banner.findFirst({
        orderBy: { position: "desc" },
        select: { position: true },
    })

    await prisma.banner.create({
        data: {
            ...parsed.data,
            link: parsed.data.link || null,
            position: (last?.position ?? 0) + 1,
        },
    })

    revalidatePath("/dashboard/banners")
    return { ok: true as const }
}

export async function toggleBanner(id: string, isActive: boolean) {
    await requireAdmin()
    await prisma.banner.update({ where: { id }, data: { isActive } })
    revalidatePath("/dashboard/banners")
}

export async function deleteBanner(id: string) {
    await requireAdmin()
    const banner = await prisma.banner.delete({ where: { id } })
    await utapi.deleteFiles(banner.imageKey) 
    revalidatePath("/dashboard/banners")
}