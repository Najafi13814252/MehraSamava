import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import BookForm from "../_components/book-form"
import PageHeader from "@/app/(dashboard)/_components/page-header"

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
    await requireAdmin()
    const { id } = await params

    const book = await prisma.book.findUnique({
        where: { id },
        include: { chapters: { orderBy: { position: "asc" } } },
    })
    if (!book) notFound()

    return (
        <>
            <PageHeader title={`ویرایش: ${book.title}`} />
            <BookForm
                bookId={book.id}
                initial={{
                    title: book.title,
                    description: book.description,
                    author: book.author,
                    narrator: book.narrator,
                    publisher: book.publisher,
                    audioPublishing: book.audioPublishing,
                    price: book.price,
                    discount: book.discount,
                    period: book.period,
                    isPublished: book.isPublished,
                    imageUrl: book.imageUrl,
                    imageKey: book.imageKey,
                    chapters: book.chapters.map((c) => ({
                        id: c.id, title: c.title, audioKey: c.audioKey,
                        audioName: c.audioName, duration: c.duration,
                    })),
                }}
            />
        </>
    )
}