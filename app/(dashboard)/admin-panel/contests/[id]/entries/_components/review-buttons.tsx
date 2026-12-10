"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { reviewVoice } from "@/app/actions/contest"


export default function ReviewButtons({ entryId }: { entryId: string }) {
    const [pending, start] = useTransition()
    const run = (s: "APPROVED" | "REJECTED") =>
        start(async () => {
            const r = await reviewVoice(entryId, s)
            if (!r.ok) alert(r.message)
        })

    return (
        <div className="flex gap-2 justify-end">
            <Button variant="user" disabled={pending} onClick={() => run("APPROVED")}>تأیید</Button>
            <Button variant="outline" disabled={pending} onClick={() => run("REJECTED")}>رد</Button>
        </div>
    )
}