"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { removeWinner, runDraw } from "@/app/actions/contest"


type Props = {
    contestId: string
    prize: { id: string; title: string; quantity: number }
    winners: { id: string; name: string; mobile: string }[]
    canDraw: boolean
}

export default function DrawPrize({ contestId, prize, winners, canDraw }: Props) {
    const [message, setMessage] = useState("")
    const [pending, start] = useTransition()
    const remaining = prize.quantity - winners.length

    return (
        <section className="bg-white border border-gray-middle rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-bold text-sm">{prize.title}</h3>
                    <p className="text-xs text-foreground-2">
                        {winners.length.toLocaleString("fa-IR")} از {prize.quantity.toLocaleString("fa-IR")} برنده
                    </p>
                </div>
                <Button
                    disabled={pending || !canDraw || remaining <= 0}
                    onClick={() =>
                        start(async () => {
                            if (!confirm(`${remaining.toLocaleString("fa-IR")} برنده برای «${prize.title}» انتخاب شود؟`)) return
                            const r = await runDraw(contestId, prize.id)
                            setMessage(r.message ?? "")
                        })
                    }
                >
                    {pending ? "در حال قرعه‌کشی..." : "اجرای قرعه‌کشی"}
                </Button>
            </div>

            {message && <p role="status" className="text-sm text-foreground-1">{message}</p>}

            {winners.length > 0 && (
                <ul className="divide-y divide-gray-low text-sm">
                    {winners.map((w) => (
                        <li key={w.id} className="flex items-center justify-between py-2">
                            <span>{w.name}</span>
                            <span dir="ltr" className="text-foreground-2">{w.mobile}</span>
                            <Button
                                variant="outline"
                                disabled={pending}
                                onClick={() =>
                                    start(async () => {
                                        if (confirm("این برنده حذف شود تا دوباره قرعه‌کشی شود؟")) await removeWinner(w.id)
                                    })
                                }
                            >
                                حذف برنده
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}