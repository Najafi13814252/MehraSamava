import BookStructuredData from "@/components/seo/book-structured-data"
import { getBookById } from "@/data/book"
import { publicMetadata } from "@/lib/seo"
import { notFound } from "next/navigation"

export async function generateMetadata({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params
  const book = await getBookById(bookId)
  if (!book) notFound()
  const description = `کتاب صوتی ${book.title}، نوشته ${book.author} با صدای ${book.narrator}. ${book.description}`.replace(/\s+/g, " ").trim().slice(0, 170)
  return publicMetadata(`کتاب صوتی ${book.title}؛ معرفی و خرید`, description, `/library/${book.id}`, book.imageUrl)
}

import { Suspense } from "react"
import BookDetails from "../_components/book-details"
import BookDetailsSkeleton from "../_components/book-skeleton"

function Book({ params }: { params: Promise<{ bookId: string }> }) {

  return (
    <div>
      <Suspense fallback={<BookDetailsSkeleton />}>
        <BookStructuredData params={params} />
        <BookDetails params={params} />
      </Suspense>
    </div>
  )
}

export default Book

