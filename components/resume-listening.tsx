"use client"
import { useSyncExternalStore } from "react"
import Link from "next/link"
import { parseProgress, readProgress } from "@/lib/listening-progress"
import { formatDuration } from "@/lib/audio"

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback)
    window.addEventListener("listening-progress", callback)
    return () => { window.removeEventListener("storage", callback); window.removeEventListener("listening-progress", callback) }
}

export default function ResumeListening({ userId, fallbackBook }: { userId: string; fallbackBook?: { id: string; title: string } }) {
    const raw = useSyncExternalStore(subscribe, () => readProgress(userId), () => null)
    const progress = parseProgress(raw)
    if (!progress) return fallbackBook ? <div className="rounded-2xl border border-gray-middle bg-white p-5"><p className="text-sm text-foreground-2">آمادهٔ شنیدن یک فصل دیگر؟</p><Link href={`/library/${fallbackBook.id}/listen`} className="mt-2 inline-block font-bold text-primary">شنیدن {fallbackBook.title} ←</Link></div> : null
    return <section className="flex flex-col justify-between gap-4 rounded-2xl bg-primary/5 p-5 sm:flex-row sm:items-center"><div><p className="eyebrow">ادامه از جایی که مانده بودید</p><h2 className="mt-1 font-bold">{progress.title}</h2><p className="mt-2 text-xs text-foreground-2">{progress.chapterTitle} · {formatDuration(progress.time)} · ذخیره در این مرورگر</p></div><Link href={`/library/${progress.bookId}/listen?chapter=${progress.chapterId}`} className="font-bold text-primary">ادامهٔ شنیدن ←</Link></section>
}
