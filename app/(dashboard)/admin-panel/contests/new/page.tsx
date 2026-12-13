import ContestForm from "../_components/contest-form"
import PageHeader from "@/app/(dashboard)/_components/page-header"
import { getNewContest } from "@/data/dashboard"
import { Suspense } from "react"
import ContestHandlerSkeleton from "../_components/contest-skeleton"

export default function NewContestPage() {
    return (
        <>
            <PageHeader title="مسابقه جدید" />
            <Suspense fallback={<ContestHandlerSkeleton />}>
                <NewContestHadler />
            </Suspense>
        </>
    )
}

async function NewContestHadler() {
    const books = await getNewContest()
    return (
        <ContestForm
            books={books}
            initial={{
                bookId: "", title: "", description: "", startsAt: "", endsAt: "",
                minScore: 0, isActive: false, questions: [], prizes: [],
            }}
        />
    )
}

