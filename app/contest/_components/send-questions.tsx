"use client"

import { Button } from "@/components/ui/button"
import { useState } from "react"

const questions = [
    {
        id: 1,
        title: "کتاب معرفی شده برای دوره اول کدام است؟",
        options: [
            "سفرنامه تهران",
            "داستان روباه",
            "خاطرات یک مسافر",
            "قصه‌های ایستگاه",
        ],
    },
    {
        id: 2,
        title: "موضوع اصلی کتاب چیست؟",
        options: [
            "زندگی روزمره",
            "سفر و ماجراجویی",
            "تاریخ ایران",
            "داستان اجتماعی",
        ],
    },
]

function SendQuestions() {
    const [answers, setAnswers] = useState<Record<number, number>>({})
    return (
        <div className="space-y-4">
            {questions.map((question, index) => (
                <div key={question.id} className="space-y-2">
                    <p className="text-sm font-medium">
                        {index + 1}. {question.title}
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                        {question.options.map((option, optionIndex) => {
                            const isSelected =
                                answers[question.id] === optionIndex

                            return (
                                <label
                                    key={optionIndex}
                                    className={`flex items-center bg-gray-light border border-gray-middle gap-2 rounded-lg px-3 py-3 text-xs cursor-pointer transition-colors ${isSelected
                                        ? "bg-primary/10 border border-primary"
                                        : "bg-muted border border-transparent"
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${question.id}`}
                                        value={optionIndex}
                                        checked={isSelected}
                                        onClick={() => {
                                            if (isSelected) {
                                                setAnswers((prev) => {
                                                    const updated = { ...prev }
                                                    delete updated[question.id]
                                                    return updated
                                                })
                                            }
                                        }}
                                        onChange={() =>
                                            setAnswers((prev) => ({
                                                ...prev,
                                                [question.id]: optionIndex,
                                            }))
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

            <Button className="w-full absolute bottom-4">ارسال پاسخ‌ها</Button>
        </div>
    )
}

export default SendQuestions