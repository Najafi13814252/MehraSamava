"use client"

import { useState } from "react"
import SendVoice from "./send-voice"
import SendQuestions from "./send-questions"

function ContestTabs() {
    const [activeTab, setActiveTab] = useState<"audio" | "questions">("audio")

    return (
        <div className="relative space-y-6 pb-60">
            {/* Tabs */}
            <div className="flex items-center justify-between text-sm">
                <button
                    onClick={() => setActiveTab("audio")}
                    className={`w-full pb-2 border-b ${activeTab === "audio"
                            ? "text-primary border-primary"
                            : "text-foreground-2 border-transparent"
                        }`}
                >
                    ارسال صوت
                </button>

                <button
                    onClick={() => setActiveTab("questions")}
                    className={`w-full pb-2 border-b ${activeTab === "questions"
                            ? "text-primary border-primary"
                            : "text-foreground-2 border-transparent"
                        }`}
                >
                    پاسخ به سوالات
                </button>
            </div>

            {/* Instructions */}
            <ol className="text-sm space-y-2">
                <li>1. بعد از شنیدن کتاب به پرسش‌ها پاسخ بده.</li>
                <li>2. برای هر سؤال یک گزینه از چهار گزینه انتخاب کن.</li>
                <li>3. برای پاسخ‌دادن می‌توانی به فصل‌های کتاب برگردی.</li>
                <li>4. پیش از ارسال، هر ۲۰ پاسخ را مرور کن.</li>
                <li>5. در پایان، دکمه ارسال پاسخ‌ها را بزن.</li>
            </ol>

            {/* Content */}
            {activeTab === "audio" ? (
                <SendVoice />
            ) : (
                <SendQuestions />
            )}
        </div>
    )
}

export default ContestTabs