import Image from "next/image"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import PageHeader from "../../_components/page-header"
import BannerForm from "./_components/banner-form"
import Badge from "../../_components/badge"
import BannerActions from "./_components/banner-actions"
import { Suspense } from "react"
import BannersSkeleton from "./_components/banner-skeleton"
import EmptyState from "@/components/feedback/empty-state"

export default function BannersPage() {
    return (
        <section className="space-y-6">
            <PageHeader title="بنرها" description="مدیریت بنرهای صفحه‌ی اصلی" />
            <Suspense fallback={<BannersSkeleton />}>
                <BannerHandler />
            </Suspense>
        </section>
    )
}

async function BannerHandler() {
    await requireAdmin()
    const banners = await prisma.banner.findMany({ orderBy: { position: "asc" } })

    return (
        <div className="space-y-6">
            <BannerForm />
            {!banners.length && <EmptyState title="هنوز بنری ساخته نشده است" description="از فرم بالا اولین بنر را بسازید. صفحهٔ اصلی بدون بنر هم معرفی باشگاه و کتاب‌ها را نمایش می‌دهد." />}

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {banners.map((b) => (
                    <div key={b.id} className="bg-white border border-gray-middle rounded-lg overflow-hidden">
                        <div className="relative aspect-3/1">
                            <Image src={b.imageUrl} alt={b.title} fill className="object-cover" />
                        </div>
                        <div className="p-3 flex items-center justify-between">
                            <div className="space-y-1">
                                <p className="text-sm font-medium">{b.title}</p>
                                <Badge tone={b.isActive ? "success" : "neutral"}>
                                    {b.isActive ? "فعال" : "غیرفعال"}
                                </Badge>
                            </div>
                            <BannerActions id={b.id} isActive={b.isActive} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
