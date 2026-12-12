
import { Gift } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { prisma } from "@/lib/prisma"
import ContestTabs from "./_components/contest-tabs"

async function ContestPage() {
    const now = new Date()

    const contest = await prisma.contest.findFirst({
        where: {
            isActive: true,
            startsAt: {
                lte: now,
            },
            endsAt: {
                gte: now,
            },
        },
        orderBy: {
            startsAt: "desc",
        },
        select: {
            id: true,
            title: true,
            description: true,
        },
    })

    return (
        <section className="space-y-6">
            <div className="bg-primary/10 rounded-lg p-3 space-y-4">
                <div className="flex flex-col items-center gap-y-2">
                    <div className="w-fit rounded-full p-1.5 bg-linear-to-b from-[#F9D5D9] to-[#FFF0F1]">
                        <HugeiconsIcon
                            icon={Gift}
                            className="size-10 text-primary"
                        />
                    </div>

                    <span className="font-bold">
                        {contest?.title ?? "مسابقه کتاب صوتی!"}
                    </span>
                </div>

                <p className="text-sm text-foreground-2 text-center">
                    {contest?.description ??
                        "اگه از تجریش تا دروازه دولت کتاب گوش بدی… هر رفت‌وآمد فرصت شنیدن بخشی از کتابه. بعد از شنیدن، برداشتت رو بفرست یا به سؤال‌ها جواب بده."}
                </p>
            </div>

            {contest ? (
                <ContestTabs contestId={contest.id} />
            ) : (
                <div className="rounded-lg border border-gray-middle p-5 text-center space-y-2">
                    <p className="font-bold">
                        در حال حاضر مسابقه فعالی وجود ندارد.
                    </p>

                    <p className="text-sm text-foreground-2">
                        لطفاً در زمان دیگری دوباره مراجعه کنید.
                    </p>
                </div>
            )}
        </section>
    )
}

export default ContestPage
