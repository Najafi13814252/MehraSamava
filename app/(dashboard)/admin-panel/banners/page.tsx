import Image from "next/image"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import PageHeader from "../../_components/page-header"
import BannerForm from "./_components/banner-form"
import Badge from "../../_components/badge"
import BannerActions from "./_components/banner-actions"

export default async function BannersPage() {
    await requireAdmin()
    const banners = await prisma.banner.findMany({ orderBy: { position: "asc" } })

    return (
        <div className="space-y-6">
            <PageHeader title="بنرها" description="مدیریت بنرهای صفحه‌ی اصلی" />
            <BannerForm />

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {banners.map((b) => (
                    <div key={b.id} className="bg-white border border-gray-middle rounded-lg overflow-hidden">
                        <div className="relative aspect-[4/3]">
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
