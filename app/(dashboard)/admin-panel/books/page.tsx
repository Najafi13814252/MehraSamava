import Image from "next/image"
import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"

import { Button } from "@/components/ui/button"

import { formatDuration } from "@/lib/audio"
import PageHeader from "../../_components/page-header"
import DataTable from "../../_components/data-table"
import Badge from "../../_components/badge"
import BookRowActions from "./_components/book-row-actions"

export default async function BooksPage() {
    await requireAdmin()
    const books = await prisma.book.findMany({
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { chapters: true, orderItems: true } } },
    })

    return (
        <>
            <PageHeader
                title="کتاب‌ها"
                description="مدیریت کتاب‌های صوتی و فصل‌ها"
                action={<Link href="/dashboard/books/new"><Button>کتاب جدید</Button></Link>}
            />
            <DataTable
                rows={books}
                columns={[
                    {
                        header: "کتاب",
                        cell: (b) => (
                            <div className="flex items-center gap-x-3">
                                <div className="relative size-12 shrink-0">
                                    <Image src={b.imageUrl} alt="" fill className="rounded-md object-cover" />
                                </div>
                                <div>
                                    <p className="font-medium">{b.title}</p>
                                    <p className="text-xs text-foreground-2">دوره {b.period.toLocaleString("fa-IR")}</p>
                                </div>
                            </div>
                        ),
                    },
                    { header: "قیمت", cell: (b) => `${b.price.toLocaleString("fa-IR")} تومان` },
                    { header: "تخفیف", cell: (b) => `${b.discount.toLocaleString("fa-IR")}٪` },
                    { header: "فصل‌ها", cell: (b) => `${b._count.chapters.toLocaleString("fa-IR")} · ${formatDuration(b.durationSec)}` },
                    { header: "فروش", cell: (b) => b._count.orderItems.toLocaleString("fa-IR") },
                    {
                        header: "وضعیت",
                        cell: (b) => <Badge tone={b.isPublished ? "success" : "neutral"}>{b.isPublished ? "منتشرشده" : "پیش‌نویس"}</Badge>,
                    },
                    { header: "", cell: (b) => <BookRowActions id={b.id} isPublished={b.isPublished} /> },
                ]}
            />
        </>
    )
}