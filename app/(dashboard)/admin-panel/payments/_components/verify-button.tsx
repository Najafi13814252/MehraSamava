"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { reverifyPayment } from "@/app/actions/payments"

export default function VerifyButton({ id }: { id: string }) {
    const [pending, start] = useTransition()
    const [message, setMessage] = useState("")

    return (
        <div className="flex flex-col items-end gap-1">
            <Button
                variant="outline"
                disabled={pending}
                onClick={() =>
                    start(async () => {
                        const r = await reverifyPayment(id)
                        setMessage(r.message)
                    })
                }
            >
                {pending ? "در حال استعلام..." : "استعلام مجدد"}
            </Button>
            {message && <p role="status" className="text-xs text-foreground-2 max-w-48 text-right">{message}</p>}
        </div>
    )
}