"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { AudioPlayer } from "./audio-player"
import { parseProgress, readProgress, saveProgress } from "@/lib/listening-progress"

export type PlayerChapter = {
    id: string
    title: string
    duration: number
}

type Props = {
    bookId: string
    chapters: PlayerChapter[]
    initialIndex?: number
    initialAutoPlay?: boolean
    userId?: string
    bookTitle?: string
}

export function ChapterPlayer({
    bookId,
    chapters,
    initialIndex = 0,
    initialAutoPlay = false,
    userId,
    bookTitle,
}: Props) {
    const router = useRouter()
    const [index, setIndex] = useState(initialIndex)
    const [autoPlay, setAutoPlay] = useState(initialAutoPlay)

    const current = chapters[index]
    const lastSaved = useRef(-1)
    const saved = userId ? parseProgress(readProgress(userId)) : null

    function handleEnded() {
        if (index >= chapters.length - 1) return

        const next = chapters[index + 1]
        setAutoPlay(true)
        setIndex(index + 1)

        // URL را بدون رندر مجدد سرور هماهنگ نگه می‌داریم (refresh فصل را حفظ می‌کند)
        window.history.replaceState(null, "", `/library/${bookId}/listen?chapter=${next.id}`)
    }

    return (
        <>
            <span className="text-sm font-medium" aria-live="polite">
                {current.title}
            </span>

            <AudioPlayer
                key={current.id}
                audioUrl={`/api/chapters/${current.id}/stream`}
                autoPlay={autoPlay}
                onEnded={handleEnded}
                initialTime={saved?.bookId === bookId && saved.chapterId === current.id ? saved.time : 0}
                onProgress={time => {
                    if (!userId || !bookTitle || !Number.isFinite(time) || Math.abs(time - lastSaved.current) < 5) return
                    lastSaved.current = time
                    saveProgress(userId, { bookId, title: bookTitle, chapterId: current.id, chapterTitle: current.title, time, updatedAt: Date.now() })
                }}
                onPlaylistClick={() =>
                    router.push(`/library/${bookId}/chapters?current=${current.id}`)
                }
            />
        </>
    )
}
