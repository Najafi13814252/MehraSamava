import { getAudiobook, getBookChapters } from "@/data/book"
import { hasPurchasedBook } from "@/data/order"
import { getCurrentUser } from "@/lib/auth/session"
import { ArrowRight02Icon, Gift } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ChapterPlayer } from "./chapter-player"

async function BookPlayer({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string }>
  searchParams: Promise<{ chapter?: string }>
}) {
  const [{ bookId }, { chapter: chapterId }] = await Promise.all([params, searchParams])

  const chapters = await getBookChapters(bookId)
  const initialIndex = Math.max(0, chapters.findIndex((c) => c.id === chapterId))


  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const audioBook = await getAudiobook(bookId)
  if (!audioBook) notFound()

  // بررسی دسترسی در زمان درخواست (بیرون از کش)
  const canListen =
    user.role === "ADMIN" || (await hasPurchasedBook(user.id, bookId))
  if (!canListen) redirect(`/library/${bookId}`)

  return (
    <section className="absolute top-0 bg-white w-full">
      <Link href={`/library/${bookId}`} className="flex items-center gap-x-2 p-3 font-medium text-sm border-b border-gray-middle">
        <HugeiconsIcon icon={ArrowRight02Icon} className="size-5" />
        {audioBook.title}
      </Link>

      <div className="mt-4 flex flex-col items-center gap-y-8">
        <div className="relative w-50 aspect-2/2.5 mx-auto">
          <Image src={audioBook.imageUrl} fill alt={audioBook.title} className="rounded-md object-cover" />
        </div>

        {chapters.length > 0 ? (
          <ChapterPlayer
            bookId={bookId}
            chapters={chapters}
            initialIndex={initialIndex}
            initialAutoPlay={Boolean(chapterId)}
          />
        ) : (
          <p className="text-sm text-foreground-2">برای این کتاب هنوز فصلی ثبت نشده است.</p>
        )}

        {/* Contest */}
        <div className="bg-primary/10 rounded-lg p-3 space-y-4 m-4">
          <div className="flex items-center gap-x-2">
            <div className="w-fit rounded-full p-1.5 bg-linear-to-b from-[#F9D5D9] to-[#FFF0F1]">
              <HugeiconsIcon icon={Gift} className="size-6 text-primary-hover" />
            </div>
            <span className="font-bold">مسابقه کتاب صوتی!</span>
          </div>
          <p className="text-sm text-foreground-2">اگه از تجریش تا دروازه دولت کتاب گوش بدی… هر رفت‌وآمد فرصت شنیدن بخشی از کتابه. بعد از شنیدن، برداشتت رو بفرست یا به ۲۰ سؤال چهارگزینه‌ای جواب بده.</p>
          <Link href="/contest">
            <Button>شرکت در مسابقه</Button>
          </Link>
        </div>
      </div>
    </section>
  )
}

export default BookPlayer