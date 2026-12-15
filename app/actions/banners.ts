"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import { deleteUploads } from "@/lib/storage"

const bannerSchema = z.object({
    title: z.string().trim().min(2, "عنوان را وارد کنید").max(100),
    imageUrl: z.string().startsWith("/api/files/images/", "تصویر آپلود نشده است"),
    imageKey: z.string().regex(/^images\/[\w-]+\.\w+$/, "تصویر آپلود نشده است"),
    link: z.string().trim().max(2048).refine(value => {
        if (!value) return true
        if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return true
        try { return new URL(value).protocol === "https:" } catch { return false }
    }, "لینک باید مسیر داخلی یا آدرس HTTPS باشد.").optional(),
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

    revalidatePath("/admin-panel/banners")
    return { ok: true as const }
}

export async function toggleBanner(id: string, isActive: boolean) {
    await requireAdmin()
    await prisma.banner.update({ where: { id }, data: { isActive } })
    revalidatePath("/admin-panel/banners")
}

export async function deleteBanner(id: string) {
    await requireAdmin()
    const banner = await prisma.banner.delete({ where: { id } })
    await deleteUploads([banner.imageKey])
    revalidatePath("/admin-panel/banners")
}