import type { MetadataRoute } from "next"
import { connection } from "next/server"
import { prisma } from "@/lib/prisma"
import { siteUrl } from "@/lib/seo"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    await connection()
    const books = await prisma.book.findMany({ where: { isPublished: true }, select: { id: true } })
    return [{ url: siteUrl() }, { url: siteUrl("/library") }, ...books.map(book => ({ url: siteUrl(`/library/${book.id}`) }))]
}
