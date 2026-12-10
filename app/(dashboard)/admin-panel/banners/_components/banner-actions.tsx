"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { deleteBanner, toggleBanner } from "@/app/actions/banners";

export default function BannerActions({ id, isActive }: { id: string; isActive: boolean }) {
    const [pending, start] = useTransition()

    return (
        <div className="flex gap-2">
            <Button variant="user" disabled={pending} onClick={() => start(() => toggleBanner(id, !isActive))}>
                {isActive ? "غیرفعال" : "فعال"}
            </Button>
            <Button
                variant="outline"
                disabled={pending}
                onClick={() => {
                    if (confirm("این بنر حذف شود؟")) start(() => deleteBanner(id))
                }}
            >
                حذف
            </Button>
        </div>
    )
}