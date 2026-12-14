import { getBooks } from "@/data/book"
import { Circle } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"
import { connection } from "next/server"

async function BookCard() {
    await connection()

    const books = await getBooks()
    return (
        <div className="px-4">
            <div className="bg-gray-light rounded-lg flex flex-col p-2 cursor-pointer border border-gray-light hover:border-primary duration-200">
                {books.map(book => (
                    <Link href={`/library/${book.id}`} key={book.id}>
                        <div className="relative w-50 aspect-3/3.5 mx-auto">
                            <Image src={book.imageUrl} fill alt="book" className="rounded-md object-cover" />
                        </div>

                        <div className="space-y-2 pt-2">
                            <p className="font-medium">{book.title}</p>
                            <div className="flex items-center gap-x-2 text-sm">
                                <p className="text-foreground-1">دوره اول</p>
                                <HugeiconsIcon icon={Circle} className="fill-gray-300 text-gray-300 size-2" />
                                <p className="text-primary">{book.discount}% تخفیف</p>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>

    )
}

export default BookCard