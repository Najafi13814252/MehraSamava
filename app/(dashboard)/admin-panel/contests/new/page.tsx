import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import ContestForm from "../_components/contest-form"
import PageHeader from "@/app/(dashboard)/_components/page-header"

export default async function NewContestPage() {
    await requireAdmin()
    const books = await prisma.book.findMany({ select: { id: true, title: true }, orderBy: { createdAt: "desc" } })

    return (
        <>
            <PageHeader title="مسابقه جدید" />
            <ContestForm
                books={books}
                initial={{
                    bookId: "", title: "", description: "", startsAt: "", endsAt: "",
                    minScore: 0, isActive: false, questions: [], prizes: [],
                }}
            />
        </>
    )
}