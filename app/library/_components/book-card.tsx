import { getBooks } from "@/data/book"
import { Circle } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"

async function BookCard() {
    const books = await getBooks()
    return (
        <div className="bg-gray-100 rounded-lg flex flex-col p-2 max-w-50 cursor-pointer border border-gray-100 hover:border-primary duration-200">
            {books.map(book => (
                <Link href={`/library/${book.id}`} key={book.id}>
                    <div className="relative w-full aspect-3/3.5 mx-auto">
                        <Image src={book.imageUrl} fill alt="book" className="rounded-md object-cover" />
                    </div>

                    <div className="space-y-2 pt-2">
                        <p className="font-medium">{book.title}</p>
                        <div className="flex items-center gap-x-2 text-sm">
                            <p>دوره اول</p>
                            <HugeiconsIcon icon={Circle} className="fill-gray-200 text-gray-200 size-2" />
                            <p className="text-primary">{book.discount}% تخفیف</p>
                        </div>
                    </div>
                </Link>
            ))}
        </div>

    )
}

export default BookCard