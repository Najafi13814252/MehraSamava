import Image from "next/image"
import EmptyState from "@/components/feedback/empty-state"
import { notFound, redirect } from "next/navigation"
import { ArrowRight02Icon, Clock01Icon, PlayIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { getBookById, getBookChapters } from "@/data/book"
import { hasPurchasedBook } from "@/data/order"
import { getCurrentUser } from "@/lib/auth/session"
import { formatChapterDuration, formatTotalDuration } from "@/lib/format"

async function ChaptersList({
    params,
    searchParams,
}: {
    params: Promise<{ bookId: string }>
    searchParams: Promise<{ current?: string }>
}) {
    const [{ bookId }, { current }] = await Promise.all([params, searchParams])

    const user = await getCurrentUser()
    if (!user) redirect("/login")

    const book = await getBookById(bookId)
    if (!book) notFound()

    const canListen = user.role === "ADMIN" || (await hasPurchasedBook(user.id, bookId))
    if (!canListen) redirect(`/library/${bookId}`)

    const chapters = await getBookChapters(bookId)
    const totalSec = chapters.reduce((sum, c) => sum + c.duration, 0)

    // اگر current نامعتبر بود، فصل اول فعال حساب می‌شود
    const currentId = chapters.some((c) => c.id === current) ? current : chapters[0]?.id
    const backHref = `/library/${bookId}/listen${currentId ? `?chapter=${currentId}` : ""}`

    return (
        <section className="mx-auto w-full max-w-3xl rounded-2xl border border-gray-middle bg-white">
            {/* Header */}
            <a
                href={backHref}
                className="flex items-center gap-x-2 border-b border-gray-middle p-3 text-sm font-medium"
            >
                <HugeiconsIcon icon={ArrowRight02Icon} className="size-5" />
                فهرست {book.title}
            </a>

            {/* Book info */}
            <div className="flex items-center gap-x-4 border-b border-gray-light p-4">
                <div className="relative aspect-3/4 w-24 shrink-0">
                    <Image src={book.imageUrl} alt={book.title} fill className="rounded-md object-cover" />
                </div>
                <div className="space-y-4 text-sm">
                    <p>
                        <span className="text-foreground-2">نویسنده </span>
                        <span className="font-medium">{book.author}</span>
                    </p>
                    <p>
                        <span className="text-foreground-2">مدت زمان </span>
                        <span className="font-medium">{formatTotalDuration(totalSec)}</span>
                    </p>
                </div>
            </div>

            {/* Chapters */}
            {chapters.length === 0 ? (
                <EmptyState title="هنوز فصلی برای پخش آماده نیست" description="پس از انتشار، فصل‌ها در این فهرست نمایش داده می‌شوند." href={`/library/${bookId}`} action="بازگشت به معرفی کتاب" />
            ) : (
                <ol className="divide-y divide-gray-light px-4">
                    {chapters.map((chapter, i) => {
                        const active = chapter.id === currentId

                        return (
                            <li key={chapter.id}>
                                <a
                                    href={`/library/${bookId}/listen?chapter=${chapter.id}`}
                                    aria-current={active ? "true" : undefined}
                                    className="flex items-center gap-x-4 py-4"
                                >
                                    {/* شماره / نشانگر فصل جاری */}
                                    <span className="flex w-6 shrink-0 justify-center text-sm">
                                        {active ? (
                                            <span className="flex size-6 items-center justify-center rounded-full bg-primary text-white">
                                                <HugeiconsIcon icon={PlayIcon} className="size-3.5" />
                                            </span>
                                        ) : (
                                            (i + 1).toLocaleString("fa-IR")
                                        )}
                                    </span>

                                    <div className="space-y-2">
                                        <p className="text-sm font-medium">{chapter.title}</p>

                                        <div className="flex items-center gap-x-1 text-xs text-foreground-2">
                                            <HugeiconsIcon icon={Clock01Icon} className="size-4" />
                                            <span>{formatChapterDuration(chapter.duration)}</span>
                                        </div>
                                    </div>
                                </a>
                            </li>
                        )
                    })}
                </ol>
            )}
        </section>
    )
}

export default ChaptersList