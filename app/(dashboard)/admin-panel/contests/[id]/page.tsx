import { notFound } from "next/navigation"
import ContestForm from "../_components/contest-form"
import PageHeader from "@/app/(dashboard)/_components/page-header"
import { getEditedContest } from "@/data/dashboard"
import { Suspense } from "react"
import ContestHandlerSkeleton from "../_components/contest-skeleton"

// تبدیل Date به مقدار datetime-local به وقت محلی
function toLocalInput(d: Date) {
    const offset = d.getTimezoneOffset() * 60000
    return new Date(d.getTime() - offset).toISOString().slice(0, 16)
}

export default function EditContestPage({ params }: { params: Promise<{ id: string }> }) {
    return(
        <Suspense fallback={<ContestHandlerSkeleton />}>
            <EditContestHandler params={params}/>
        </Suspense>
    )
}

async function EditContestHandler({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const {contest, books, quizCount} = await getEditedContest(id)

    if (!contest) notFound()

        return (
        <>
            <PageHeader title={`ویرایش: ${contest.title}`} />
            <ContestForm
                contestId={contest.id}
                books={books}
                questionsLocked={quizCount > 0}
                initial={{
                    bookId: contest.bookId,
                    title: contest.title,
                    description: contest.description ?? "",
                    startsAt: toLocalInput(contest.startsAt),
                    endsAt: toLocalInput(contest.endsAt),
                    minScore: contest.minScore,
                    isActive: contest.isActive,
                    questions: contest.questions.map((q) => ({
                        id: q.id, text: q.text, options: q.options, correctIndex: q.correctIndex,
                    })),
                    prizes: contest.prizes.map((p) => ({
                        id: p.id, title: p.title, description: p.description ?? "", quantity: p.quantity,
                    })),
                }}
            />
        </>
    )
}