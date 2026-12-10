"use client"

import Link from "next/link"
import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { deleteBook, togglePublish } from "@/app/actions/books";


export default function BookRowActions({ id, isPublished }: { id: string; isPublished: boolean }) {
    const [pending, start] = useTransition()

    return (
        <div className="flex gap-2 justify-end">
            <Link href={`/admin-panel/books/${id}`}><Button variant="user">ویرایش</Button></Link>
            <Button variant="user" disabled={pending} onClick={() => start(() => togglePublish(id, !isPublished))}>
                {isPublished ? "پیش‌نویس" : "انتشار"}
            </Button>
            <Button
                variant="outline"
                disabled={pending}
                onClick={() =>
                    start(async () => {
                        if (!confirm("این کتاب حذف شود؟")) return
                        const r = await deleteBook(id)
                        if (!r.ok) alert(r.message)
                    })
                }
            >
                حذف
            </Button>
        </div>
    )
}