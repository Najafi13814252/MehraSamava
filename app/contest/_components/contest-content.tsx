import { connection } from "next/server"

import { getContestPageData } from "@/data/contest"
import ContestTabs from "./contest-tabs"

export default async function ContestContent() {
    await connection()

    const {
        contest,
        entryMode,
        voiceStatus,
    } = await getContestPageData()

    if (!contest) {
        return (
            <div className="rounded-lg border border-gray-middle p-5 text-center space-y-2">
                <p className="font-bold">
                    در حال حاضر مسابقه فعالی وجود ندارد.
                </p>

                <p className="text-sm text-foreground-2">
                    لطفاً در زمان دیگری دوباره مراجعه کنید.
                </p>
            </div>
        )
    }

    return (
        <ContestTabs
            contestId={contest.id}
            questions={contest.questions}
            entryMode={entryMode}
            voiceStatus={voiceStatus}
        />
    )
}