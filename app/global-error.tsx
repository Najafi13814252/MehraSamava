"use client"
import RouteError from "@/components/feedback/route-error"
import "./globals.css"

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
    return <html lang="fa" dir="rtl"><body><RouteError retry={retry} /></body></html>
}
