import { getAudiobook } from "@/data/book"
import { ArrowRight02Icon, Gift } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"
import { AudioPlayer } from "./audio-player"
import { Button } from "@/components/ui/button"

async function BookPlayer({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params
  const audioBook = await getAudiobook(bookId)
  return (
    <section className="absolute top-0 bg-white w-full">
      <Link href={`/library/${bookId}`} className="flex items-center gap-x-2 p-3 font-medium text-sm border-b border-gray-middle">
        <HugeiconsIcon icon={ArrowRight02Icon} className="size-5" />
        {audioBook?.title}
      </Link>

      <div className="mt-4 flex flex-col items-center gap-y-8">
        <div className="relative w-50 aspect-2/2.5 mx-auto">
          <Image src={audioBook?.imageUrl ?? ""} fill alt={audioBook?.title ?? "book"} className="rounded-md object-cover" />
        </div>

        <span className="text-sm">نام فهرست کتاب</span>

        <AudioPlayer audioUrl="/audio-01.mp3" />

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