"use client";

import { MediaPlayer, MediaProvider } from "@vidstack/react";
import { PlayerControls } from "./player-controls";
import { useRef, useState } from "react";
import type { MediaPlayerInstance } from "@vidstack/react";
import { Button } from "@/components/ui/button";

type AudioPlayerProps = {
    audioUrl: string;
    autoPlay?: boolean;
    onEnded?: () => void;
    onPlaylistClick?: () => void;
    initialTime?: number;
    onProgress?: (time: number) => void;
};

export function AudioPlayer({
    audioUrl,
    autoPlay = false,
    onEnded,
    onPlaylistClick,
    initialTime = 0,
    onProgress,
}: AudioPlayerProps) {
    const player = useRef<MediaPlayerInstance>(null);
    const restored = useRef(false);
    const [failed, setFailed] = useState(false);
    const [waiting, setWaiting] = useState(true);
    const [attempt, setAttempt] = useState(0);
    return (
        <div className="w-full max-w-xl space-y-3 rounded-2xl border border-gray-middle p-4">
        {waiting && !failed && <p role="status" className="text-center text-sm text-foreground-2">در حال آماده‌سازی صوت…</p>}
        {failed && <div role="alert" className="space-y-3 text-center text-sm"><p>فایل صوتی پخش نشد. اتصال اینترنت را بررسی کنید.</p><Button onClick={() => { setFailed(false); setWaiting(true); restored.current = false; setAttempt(a => a + 1) }}>تلاش دوباره برای پخش</Button></div>}
        <MediaPlayer
            key={`${audioUrl}-${attempt}`}
            ref={player}
            logLevel="silent"
            src={{ src: audioUrl, type: "audio/mpeg" }}
            viewType="audio"
            streamType="on-demand"
            load="eager"
            preload="metadata"
            autoPlay={autoPlay}
            onEnded={onEnded}
            onCanPlay={() => { setWaiting(false); if (!restored.current && player.current) { if (initialTime > 0 && initialTime < player.current.duration) player.current.currentTime = initialTime; restored.current = true; } }}
            onWaiting={() => setWaiting(true)}
            onPlaying={() => setWaiting(false)}
            onError={() => { setFailed(true); setWaiting(false); }}
            onTimeUpdate={detail => onProgress?.(detail.currentTime)}
            playsInline
            className="w-full bg-white"
        >
            <MediaProvider />

            <PlayerControls onPlaylistClick={onPlaylistClick} />
        </MediaPlayer>
        </div>
    );
}
