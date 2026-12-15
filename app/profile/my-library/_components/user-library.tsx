
import { getMyLibraryBooks } from "@/data/users";
import {
    ArrowRight02Icon,
    HeadphonesIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default async function UserLibrary() {
    const books = await getMyLibraryBooks();

    if (!books) {
        return (
            <section className="py-6">
                <Link
                    href="/profile"
                    className="flex items-center gap-2"
                >
                    <HugeiconsIcon
                        icon={ArrowRight02Icon}
                        className="size-5"
                    />
                    <h1 className="font-bold">کتابخانه من</h1>
                </Link>

                <p className="py-10 text-center text-sm text-gray-500">
                    برای مشاهده کتابخانه ابتدا وارد حساب کاربری شوید.
                </p>
                <Link href="/login" className="inline-flex min-h-11 items-center px-4 text-sm text-primary">ورود و مشاهده کتابخانه</Link>
            </section>
        );
    }

    return (
        <section className="pb-10">
            {/* Header */}
            <div className="flex items-center gap-2 py-5">
                <Link href="/profile">
                    <HugeiconsIcon
                        icon={ArrowRight02Icon}
                        className="size-5"
                    />
                </Link>

                <h1 className="font-bold">کتابخانه من</h1>
            </div>

            <div className="mb-5 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                    کتاب‌های خریداری‌شده شما
                </p>

                <span className="text-xs text-gray-500">
                    {numberFormatter.format(books.length)} کتاب
                </span>
            </div>

            {books.length === 0 ? (
                <div className="rounded-xl border border-gray-light px-4 py-10 text-center">
                    <HugeiconsIcon
                        icon={HeadphonesIcon}
                        className="mx-auto mb-4 size-10 text-gray-400"
                    />

                    <p className="font-medium">
                        کتابخانه شما خالی است
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                        بعد از خرید کتاب صوتی، آن را در این قسمت مشاهده می‌کنید.
                    </p>

                    <Link
                        href="/library"
                        className="mt-5 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm text-white"
                    >
                        مشاهده کتاب‌های صوتی
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 min-[400px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {books.map((book) => (
                        <Link
                            key={book.id}
                            href={`/library/${book.id}/listen`}
                            className="rounded-xl border border-gray-light p-2 transition-colors hover:border-primary"
                        >
                            <div className="relative aspect-3/3.5 overflow-hidden rounded-lg">
                                <Image
                                    src={book.imageUrl}
                                    alt={book.title}
                                    fill
                                    sizes="(max-width: 640px) 50vw, 200px"
                                    className="object-cover"
                                />
                            </div>

                            <div className="space-y-2 pt-3">
                                <p className="line-clamp-2 text-sm font-bold">
                                    {book.title}
                                </p>

                                <p className="line-clamp-1 text-xs text-gray-500">
                                    {book.author}
                                </p>

                                <div className="flex items-center gap-1 text-xs text-primary">
                                    <HugeiconsIcon
                                        icon={HeadphonesIcon}
                                        className="size-4"
                                    />
                                    <span>گوش دادن به کتاب</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
