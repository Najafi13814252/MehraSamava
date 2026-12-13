import { getBookById } from "@/data/book"
import { ArrowLeft, Gift, Music02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { getFinalPrice } from "@/lib/payment/pricing"
import { getCurrentUser } from "@/lib/auth/session"
import { notFound } from "next/navigation"
import { hasPurchasedBook } from "@/data/order"
import { isInCart } from "@/data/cart"
import AddToCartButton from "./add-to-cart-button"

async function BookDetails({ params }: { params: Promise<{ bookId: string }> }) {
    const { bookId } = await params

    const [book, user] = await Promise.all([
        getBookById(bookId),
        getCurrentUser(),
    ])
    if (!book) notFound()

    const isPurchased = user ? await hasPurchasedBook(user.id, book.id) : false
    const inCart = user && !isPurchased ? await isInCart(user.id, book.id) : false

    const { price, discount } = book
    const finalPrice = getFinalPrice({ price, discount })

    return (
        <section className="relative space-y-6 pb-60 px-4">
            {/* Breadcrumb */}
            <div className="flex items-center gap-x-1.5 text-xs">
                <Link href="/library" className="text-foreground-2">کتاب‌های صوتی</Link>
                <HugeiconsIcon icon={ArrowLeft} className="text-foreground-2 size-3" />
                <p className="">{book?.title}</p>
            </div>

            {/* Image */}
            <div className="relative w-50 aspect-3/3.5 mx-auto">
                <Image src={book?.imageUrl ?? ""} fill alt={book?.title ?? "book"} className="rounded-md object-cover" />
            </div>


            <div className="space-y-4 w-full">
                {/* Title */}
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
                {isPurchased && (
                    <Link href={`/library/${bookId}/listen`} className="flex items-center justify-between bg-gray-light rounded-lg p-2">
                        <div className="flex items-center gap-x-2">
                            <div className="bg-white p-1 rounded-full w-fit">
                                <div className="bg-primary/15 w-fit rounded-full p-1.5">
                                    <HugeiconsIcon icon={Music02Icon} className="size-5 fill-primary text-primary" />
                                </div>
                            </div>

                            <span>گوش دادن به کتاب صوتی</span>
                        </div>

                        <HugeiconsIcon icon={ArrowLeft} className="size-5" />
                    </Link>
                )}

                {/* Contest */}
                {isPurchased && (
                    <div className="bg-primary/10 rounded-lg p-3 space-y-4">
                        <div className="flex items-center gap-x-2">
                            <div className="w-fit rounded-full p-1.5 bg-linear-to-b from-[#F9D5D9] to-[#FFF0F1]">
                                <HugeiconsIcon icon={Gift} className="size-6 text-primary-hover" />
                            </div>
                            <span className="font-bold">مسابقه کتاب صوتی!</span>
                        </div>
                        <p className="text-sm text-foreground-2">
                            اگه از تجریش تا دروازه دولت کتاب گوش بدی… هر رفت‌وآمد فرصت شنیدن بخشی از کتابه. بعد از شنیدن، برداشتت رو بفرست یا به ۲۰ سؤال چهارگزینه‌ای جواب بده.
                        </p>
                        <Button>
                            <Link href="/contest">
                                شرکت در مسابقه
                            </Link>
                        </Button>
                    </div>
                )}
            </div>

            {/* Price */}
            {!isPurchased && (
                <div className="absolute bottom-0 right-0 flex items-center justify-between w-full px-4 py-2 border-t border-t-gray-middle">
                    {discount > 0 ? (
                        <div>
                            <div className="flex items-center gap-x-2">
                                <p className="line-through text-foreground-2 text-sm">{(book?.price)?.toLocaleString('fa-ir')}</p>
                                <span className="bg-primary text-white rounded-lg px-1.5 py-1 text-xs">% {book?.discount}</span>
                            </div>

                            <p className="font-bold">{finalPrice.toLocaleString('fa-ir')} تومان</p>
                        </div>
                    ) : (
                        <p className="font-bold">{price.toLocaleString('fa-ir')} تومان</p>
                    )}

                    {inCart ? (
                        <Link href="/cart" className={buttonVariants({ variant: "outline", size: "lg" })}>
                            مشاهده سبد خرید
                        </Link>
                    ) : (
                        <AddToCartButton bookId={bookId} />
                    )}
                </div>
            )}
        </section>
    )
}

export default BookDetails