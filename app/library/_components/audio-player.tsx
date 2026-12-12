"use client";

import { MediaPlayer, MediaProvider } from "@vidstack/react";
import { PlayerControls } from "./player-controls";

type AudioPlayerProps = {
    audioUrl: string;
    autoPlay?: boolean;
    onEnded?: () => void;
    onPlaylistClick?: () => void;
};

export function AudioPlayer({
    audioUrl,
    autoPlay = false,
    onEnded,
    onPlaylistClick,
}: AudioPlayerProps) {
    return (
        <MediaPlayer
            logLevel="silent"
            src={{ src: audioUrl, type: "audio/mpeg" }}
            viewType="audio"
            streamType="on-demand"
            load="eager"
            preload="metadata"
            autoPlay={autoPlay}
            onEnded={onEnded}
            playsInline
            className="w-full bg-white"
        >
            <MediaProvider />

            <PlayerControls onPlaylistClick={onPlaylistClick} />
        </MediaPlayer>
    );
}