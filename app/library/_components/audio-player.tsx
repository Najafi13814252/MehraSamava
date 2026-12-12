"use client";

import { MediaPlayer, MediaProvider } from "@vidstack/react";
import { PlayerControls } from "./player-controls";

type AudioPlayerProps = {
    audioUrl: string;
    onPlaylistClick?: () => void;
};

export function AudioPlayer({
    audioUrl,
    onPlaylistClick,
}: AudioPlayerProps) {
    return (
        <MediaPlayer
            logLevel="silent"
            src={audioUrl}
            viewType="audio"
            streamType="on-demand"
            load="eager"
            preload="metadata"
            playsInline
            className="w-full bg-white"
        >
            <MediaProvider />

            <PlayerControls
                onPlaylistClick={onPlaylistClick}
            />
        </MediaPlayer>
    );
}
