import { requireAdmin } from "@/lib/auth/admin"
import BookForm from "../_components/book-form"
import PageHeader from "@/app/(dashboard)/_components/page-header"

export default async function NewBookPage() {
    await requireAdmin()
    return (
        <>
            <PageHeader title="کتاب جدید" />
            <BookForm
                initial={{
                    title: "", description: "", author: "", narrator: "",
                    publisher: "", audioPublishing: "سماوا",
                    price: 0, discount: 0, period: 1, isPublished: false,
                    imageUrl: "", imageKey: "", chapters: [],
                }}
            />
        </>
    )
}