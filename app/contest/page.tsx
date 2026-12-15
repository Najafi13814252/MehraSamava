import { Suspense } from "react"

import { Gift } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import ContestContent from "./_components/contest-content"

function ContestLoading() {
    return (
        <div className="rounded-lg border border-gray-middle p-5 text-center">
            در حال دریافت اطلاعات مسابقه...
        </div>
    )
}

async function ContestPage() {
    return (
        <section className="space-y-6">
            <div className="bg-primary/5 rounded-2xl p-6 space-y-4">
                <div className="flex flex-col items-center gap-y-2">
                    <div className="w-fit rounded-full p-1.5 bg-linear-to-b from-[#F9D5D9] to-[#FFF0F1]">
                        <HugeiconsIcon
                            icon={Gift}
                            className="size-10 text-primary"
                        />
                    </div>

                    <span className="font-bold">
                        مسابقه کتاب صوتی!
                    </span>
                </div>

                <p className="text-sm text-foreground-2 text-center">
                    اگه از تجریش تا دروازه دولت کتاب گوش بدی…
                    هر رفت‌وآمد فرصت شنیدن بخشی از کتابه.
                </p>
            </div>

            <Suspense fallback={<ContestLoading />}>
                <ContestContent />
            </Suspense>
        </section>
    )
}

export default ContestPage
