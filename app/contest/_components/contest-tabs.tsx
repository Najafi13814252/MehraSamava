
"use client"

import { useState } from "react"

import SendVoice from "./send-voice"
import SendQuestions from "./send-questions"

type ContestTabsProps = {
    contestId: string
}

export default function ContestTabs({
    contestId,
}: ContestTabsProps) {
    const [activeTab, setActiveTab] = useState<
        "audio" | "questions"
    >("audio")

    return (
        <div className="relative space-y-6 pb-60">
            <div className="flex items-center justify-between text-sm">
                <button
                    type="button"
                    onClick={() => setActiveTab("audio")}
                    className={`w-full pb-2 border-b ${activeTab === "audio"
                            ? "text-primary border-primary"
                            : "text-foreground-2 border-transparent"
                        }`}
                >
                    ارسال صوت
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("questions")}
                    className={`w-full pb-2 border-b ${activeTab === "questions"
                            ? "text-primary border-primary"
                            : "text-foreground-2 border-transparent"
                        }`}
                >
                    پاسخ به سوالات
                </button>
            </div>

            <ol className="text-sm space-y-2">
                <li>
                    1. بعد از شنیدن کتاب به پرسش‌ها پاسخ بده.
                </li>
                <li>
                    2. برای هر سؤال یک گزینه از چهار گزینه انتخاب کن.
                </li>
                <li>
                    3. برای پاسخ‌دادن می‌توانی به فصل‌های کتاب برگردی.
                </li>
                <li>
                    4. پیش از ارسال، پاسخ‌ها را مرور کن.
                </li>
                <li>
                    5. در پایان، دکمه ارسال را بزن.
                </li>
            </ol>

            {activeTab === "audio" ? (
                <SendVoice contestId={contestId} />
            ) : (
                <SendQuestions />
            )}
        </div>
    )
}
