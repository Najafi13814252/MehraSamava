"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AudioPlayer } from "./audio-player"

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
}

export function ChapterPlayer({
    bookId,
    chapters,
    initialIndex = 0,
    initialAutoPlay = false,
}: Props) {
    const router = useRouter()
    const [index, setIndex] = useState(initialIndex)
    const [autoPlay, setAutoPlay] = useState(initialAutoPlay)

    const current = chapters[index]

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
                audioUrl={`/api/chapters/${current.id}/stream`}
                autoPlay={autoPlay}
                onEnded={handleEnded}
                onPlaylistClick={() =>
                    router.push(`/library/${bookId}/chapters?current=${current.id}`)
                }
            />
        </>
    )
}