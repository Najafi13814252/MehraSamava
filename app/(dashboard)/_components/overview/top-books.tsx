import Image from "next/image"
import Link from "next/link"
import { getTopBooks } from "@/data/dashboard"
import EmptyState from "@/components/feedback/empty-state"

export default async function TopBooks() {
    const books = await getTopBooks()

    return (
        <section className="bg-white border border-gray-middle rounded-lg p-4 h-full">
            <h2 className="font-bold text-sm mb-3">پرفروش‌ترین کتاب‌ها</h2>

            {books.length === 0 ? (
                <EmptyState title="هنوز فروشی ثبت نشده است" description="پس از اولین خرید موفق، پرفروش‌ترین کتاب‌ها اینجا نمایش داده می‌شوند." href="/admin-panel/books" action="مدیریت کتاب‌ها" />
            ) : (
                <ul className="space-y-3">
                    {books.map((b, i) => (
                        <li key={b.id}>
                            <Link href={`/admin-panel/books/${b.id}`} className="flex items-center gap-x-3 hover:text-primary duration-150">
                                <span className="w-4 text-xs text-foreground-2">{(i + 1).toLocaleString("fa-IR")}</span>
                                <div className="relative size-10 shrink-0">
                                    <Image src={b.imageUrl} alt="" fill className="rounded-md object-cover" />
                                </div>
                                <span className="flex-1 text-sm truncate">{b.title}</span>
                                <span className="text-xs text-foreground-2">{b.sold.toLocaleString("fa-IR")} فروش</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
