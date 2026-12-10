"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { toggleContest } from "@/app/actions/contest";

export default function ContestToggle({ id, isActive }: { id: string; isActive: boolean }) {
    const [pending, start] = useTransition()
    return (
        <Button
            variant="user"
            disabled={pending}
            onClick={() => start(async () => {
                const r = await toggleContest(id, !isActive)
                if (!r.ok) alert(r.message)
            })}
        >
            {isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
        </Button>
    )
}