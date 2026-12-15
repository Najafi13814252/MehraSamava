"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import EmptyState from "@/components/feedback/empty-state"
import { errorMessage } from "@/lib/ui-error"

type Question = {
    id: string
    text: string
    options: string[]
}

export default function SendQuestions({
    contestId,
    questions,
}: {
    contestId: string
    questions: Question[]
}) {
    const [answers, setAnswers] = useState<Record<string, number>>({})
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState(false)

    function selectAnswer(questionId: string, optionIndex: number) {
        setAnswers((prev) => ({
            ...prev,
            [questionId]: optionIndex,
        }))
    }

    async function submit() {
        setError("")

        if (questions.length === 0) {
            setError("سؤالی برای این مسابقه تعریف نشده است.")
            return
        }

        if (Object.keys(answers).length !== questions.length) {
            setError("لطفاً به تمام سؤالات پاسخ دهید.")
            return
        }

        setLoading(true)

        try {
            const response = await fetch(
                `/api/contests/${contestId}/quiz`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ answers }),
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message ?? "ثبت پاسخ‌ها انجام نشد."
                )
            }

            setSuccess(true)
        } catch (e) {
            setError(errorMessage(e, "ارتباط برقرار نشد. پاسخ‌های شما حفظ شده‌اند؛ دوباره تلاش کنید."))
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div role="status" className="rounded-lg bg-green-50 border border-green-200 p-5 text-center space-y-2">
                <p className="font-bold text-green-700">
                    پاسخ‌های شما با موفقیت ثبت شد.
                </p>

                <p className="text-sm text-green-600">
                    نتیجه آزمون در سیستم ثبت شده است.
                </p>
            </div>
        )
    }

    if (questions.length === 0) return <EmptyState title="سؤال‌های این دوره هنوز آماده نیستند" description="می‌توانید از زبانهٔ ارسال صوت استفاده کنید یا پس از انتشار سؤال‌ها به این بخش برگردید." />

    return (
        <div className="space-y-6">
            {questions.map((question, index) => (
                <div
                    key={question.id}
                    className="space-y-3"
                >
                    <p className="text-sm font-bold">
                        {index + 1}. {question.text}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {question.options.map((option, optionIndex) => {
                            const selected =
                                answers[question.id] === optionIndex

                            return (
                                <label
                                    key={optionIndex}
                                    className={`flex items-center gap-2 rounded-lg border px-3 py-3 text-xs cursor-pointer transition ${selected
                                        ? "bg-primary/10 border-primary"
                                        : "bg-gray-light border-gray-middle"
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${question.id}`}
                                        checked={selected}
                                        onChange={() =>
                                            selectAnswer(
                                                question.id,
                                                optionIndex
                                            )
                                        }
                                        className="size-4 shrink-0 accent-primary"
                                    />

                                    <span>{option}</span>
                                </label>
                            )
                        })}
                    </div>
                </div>
            ))}

            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-500"
                >
                    {error}
                </p>
            )}

            <div className="mt-6 w-full">
                <Button
                    className="w-full"
                    type="button"
                    onClick={submit}
                    disabled={loading}
                >
                    {loading
                        ? "در حال ثبت پاسخ‌ها..."
                        : "ارسال پاسخ‌ها"}
                </Button>
            </div>
        </div>
    )
}
