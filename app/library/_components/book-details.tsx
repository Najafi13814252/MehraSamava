import { Button } from "@/components/ui/button"
import { getBookById } from "@/data/book"
import { ArrowLeft, Music02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"

async function BookDetails({ params }: { params: Promise<{ bookId: string }> }) {
    const { bookId } = await params
    const book = await getBookById(bookId)
    return (
        <section className="relative space-y-6 pb-96 px-4">
            {/* Breadcrumb */}
            <div className="flex items-center gap-x-1.5 text-xs">
                <Link href="/library" className="text-foreground-2">کتاب‌های صوتی</Link>
                <HugeiconsIcon icon={ArrowLeft} className="text-foreground-2 size-3" />
                <p className="">{book?.title}</p>
            </div>

            {/* Image */}
            <div className="relative w-50 aspect-3/3.5 mx-auto">
                <Image src={book?.imageUrl ?? ""} fill alt="book" className="rounded-md object-cover" />
            </div>

            {/* Title */}
            <div className="space-y-4 w-full">
                <div className="flex items-center justify-between">
                    <h3 className="font-bold">{book?.title}</h3>
                    <p className="text-foreground-2 text-sm">دوره اول</p>
                </div>

                {/* Description */}
                <p className="text-foreground-2 w-full text-sm">{book?.description}</p>

                {/* Details */}
                <div className="flex flex-col gap-y-2">
                    <span className="font-bold">مشخصات کتاب</span>
                    <ul className="divide-y-2 divide-gray-light">
                        <li className="flex items-center gap-x-1 pb-4 text-sm text-foreground-2">نویسنده <p className="text-base text-foreground">{book?.author}</p></li>
                        <li className="flex items-center gap-x-1 py-4 text-sm text-foreground-2">گوینده <p className="text-base text-foreground">{book?.narrator}</p></li>
                        <li className="flex items-center gap-x-1 py-4 text-sm text-foreground-2">ناشر <p className="text-base text-foreground">{book?.publisher}</p></li>
                        <li className="flex items-center gap-x-1 py-4 text-sm text-foreground-2">نشر صوتی <p className="text-base text-foreground">{book?.audioPublishing}</p></li>
                        <li className="flex items-center gap-x-1 py-4 text-sm text-foreground-2">مدت زمان <p className="text-base text-foreground">3:24:02</p></li>
                    </ul>
                </div>

                <div className="flex flex-col gap-y-2">
                    <span className="font-bold">درباره کتاب</span>
                    <p className="text-foreground-2 w-full text-sm">{book?.description}</p>
                </div>

                {/* Audio */}
                <div className="flex items-center justify-between bg-gray-light rounded-lg p-2">
                    <div className="flex items-center gap-x-2">
                        <div className="bg-white p-1 rounded-full w-fit">
                            <div className="bg-primary/15 w-fit rounded-full p-1.5">
                                <HugeiconsIcon icon={Music02Icon} className="size-5 fill-primary text-primary" />
                            </div>
                        </div>

                        <span>گوش دادن به کتاب صوتی</span>
                    </div>

                    <HugeiconsIcon icon={ArrowLeft} className="size-5" />
                </div>

                {/* Price */}
                <div className="absolute bottom-0 right-0 flex items-center justify-between w-full px-4 py-2 border-t border-t-gray-middle">
                    {book?.discount > 0 ? (
                        <div>
                            <div className="flex items-center gap-x-2">
                                <p className="line-through text-foreground-2 text-sm">{(book?.price)?.toLocaleString('fa-ir')}</p>
                                <span className="bg-primary text-white rounded-lg px-1.5 py-1 text-xs">% {book?.discount}</span>
                            </div>

                            <p className="font-bold">{(book?.price - ((book?.price * book?.discount) / 100)).toLocaleString('fa-ir')} تومان</p>
                        </div>
                    ) : (
                        <p className="font-bold">{(book?.price)?.toLocaleString('fa-ir')} تومان</p>
                    )}

                    <Button size="lg">خرید</Button>
                </div>
            </div>
        </section>
    )
}

export default BookDetails