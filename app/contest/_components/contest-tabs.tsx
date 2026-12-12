"use client"

import { useState } from "react"

import SendVoice from "./send-voice"
import SendQuestions from "./send-questions"

type Question = {
    id: string
    text: string
    options: string[]
}

type ContestTabsProps = {
    contestId: string
    questions: Question[]
    entryMode: "audio" | "questions" | null
    voiceStatus: "PENDING" | "APPROVED" | "REJECTED" | null
}

export default function ContestTabs({
    contestId,
    questions,
    entryMode,
    voiceStatus,
}: ContestTabsProps) {
    const [activeTab, setActiveTab] = useState<"audio" | "questions">(
        entryMode ?? "audio"
    )

    const selected = entryMode !== null

    const statusText = voiceStatus === "APPROVED"
        ? "فایل صوتی شما تأیید شده است."
        : voiceStatus === "REJECTED"
            ? "فایل صوتی شما رد شده است."
            : "فایل صوتی شما در انتظار بررسی ادمین است."

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between text-sm">
                <button
                    type="button"
                    disabled={selected && entryMode !== "audio"}
                    onClick={() => setActiveTab("audio")}
                    className={`w-full pb-2 border-b ${activeTab === "audio"
                            ? "text-primary border-primary"
                            : "text-foreground-2 border-transparent"
                        } disabled:opacity-40`}
                >
                    ارسال صوت
                </button>

                <button
                    type="button"
                    disabled={selected && entryMode !== "questions"}
                    onClick={() => setActiveTab("questions")}
                    className={`w-full pb-2 border-b ${activeTab === "questions"
                            ? "text-primary border-primary"
                            : "text-foreground-2 border-transparent"
                        } disabled:opacity-40`}
                >
                    پاسخ به سؤالات
                </button>
            </div>

            {selected && (
                <div className="rounded-lg bg-primary/10 p-3 text-sm">
                    شما قبلاً روش شرکت در این مسابقه را انتخاب کرده‌اید.
                    امکان تغییر روش شرکت وجود ندارد.
                </div>
            )}

            {activeTab === "audio" ? (
                <div className="space-y-4">
                    <ol className="text-sm space-y-2">
                        <li>۱. برداشت خود از کتاب را ضبط کنید.</li>
                        <li>۲. فایل صوتی را انتخاب کنید.</li>
                        <li>۳. فایل را برای بررسی ارسال کنید.</li>
                    </ol>

                    {selected && (
                        <p className="text-sm text-foreground-2">
                            {statusText}
                        </p>
                    )}

                    <SendVoice contestId={contestId} />
                </div>
            ) : (
                <div className="space-y-4">
                    {entryMode === "questions" ? (
                        <p className="text-sm text-foreground-2">
                            پاسخ‌های شما قبلاً ثبت شده‌اند.
                        </p>
                    ) : (
                        <SendQuestions
                            contestId={contestId}
                            questions={questions}
                        />
                    )}
                </div>
            )}
        </div>
    )
}