"use client";

import { Backward02Icon, Forward02Icon, GaugeIcon, ListMusicIcon, PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    useMediaRemote,
    useMediaState,
} from "@vidstack/react";

type Props = {
    onPlaylistClick?: () => void;
};

const speeds = [1, 1.25, 1.5, 1.75, 2];

function formatTime(time: number) {
    if (!Number.isFinite(time) || time < 0) {
        return "00:00";
    }

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${String(minutes).padStart(2, "0")}:${String(
        seconds
    ).padStart(2, "0")}`;
}

export function PlayerControls({ onPlaylistClick }: Props) {
    const remote = useMediaRemote();

    // Read Vidstack states
    const paused = useMediaState("paused");
    const currentTime = useMediaState("currentTime");
    const duration = useMediaState("duration");
    const playbackRate = useMediaState("playbackRate");

    const safeDuration =
        Number.isFinite(duration) && duration > 0 ? duration : 0;

    const safeCurrentTime =
        Number.isFinite(currentTime) ? currentTime : 0;

    const progress =
        safeDuration > 0
            ? (safeCurrentTime / safeDuration) * 100
            : 0;

    const skip = (seconds: number) => {
        const nextTime = Math.max(
            0,
            Math.min(safeCurrentTime + seconds, safeDuration)
        );

        remote.seek(nextTime);
    };

    const changeSpeed = () => {
        const currentIndex = speeds.indexOf(playbackRate);

        const nextIndex = (currentIndex + 1) % speeds.length;

        remote.changePlaybackRate(speeds[nextIndex]);
    };

    return (
        <div className="w-full bg-white px-4" dir="ltr">

            {/* Progress Bar */}
            <div className="flex items-center gap-3" dir="ltr">

                <span className="w-fit shrink-0 text-xs text-gray-500">
                    {formatTime(safeCurrentTime)}
                </span>

                <input
                    type="range"
                    min={0}
                    max={safeDuration || 1}
                    step={0.1}
                    value={Math.min(safeCurrentTime, safeDuration || 1)}
                    disabled={!safeDuration}
                    onChange={(event) =>
                        remote.seek(Number(event.target.value))
                    }
                    aria-label="موقعیت پخش صوت"
                    className="
                    h-1 w-full cursor-pointer appearance-none
                    rounded-full accent-[#BD1938]
                    disabled:cursor-not-allowed
                    disabled:opacity-50
                    [&::-webkit-slider-thumb]:size-2.5
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:bg-[#BD1938]
                    [&::-moz-range-thumb]:size-2.5
                    [&::-moz-range-thumb]:border-0
                    [&::-moz-range-thumb]:rounded-full
                    [&::-moz-range-thumb]:bg-[#BD1938]"
                    style={{
                        background: `linear-gradient(to right, #BD1938 ${progress}%, #dedede ${progress}%)`,
                    }}
                />

                <span className="w-fit shrink-0 text-left text-xs text-gray-500">
                    {formatTime(safeDuration)}
                </span>

            </div>

            <div className="flex items-center justify-between mt-5">
                {/* Playback Speed */}
                <button
                    type="button"
                    onClick={changeSpeed}
                    className="flex flex-col items-center gap-1 text-gray-500 transition hover:text-[#BD1938]"
                >
                    <HugeiconsIcon icon={GaugeIcon} className="size-5 mr-0.5" />

                    <span className="text-xs">
                        سرعت x{playbackRate}
                    </span>
                </button>

                {/* Main Controls */}
                <div className="flex items-center justify-center gap-5">

                    {/* Backward */}
                    <button
                        type="button"
                        onClick={() => skip(-15)}
                        disabled={!safeDuration}
                        aria-label="۱۵ ثانیه عقب"
                        className="text-[#BD1938] transition hover:opacity-70 disabled:opacity-40"
                    >
                        <div className="flex items-center gap-x-1">
                            <HugeiconsIcon icon={Backward02Icon} className="size-5" />
                            <span>15</span>
                        </div>
                    </button>

                    {/* Play / Pause */}
                    <button
                        type="button"
                        onClick={() => {
                            if (paused) {
                                remote.play();
                            } else {
                                remote.pause();
                            }
                        }}
                        aria-label={paused ? "پخش" : "توقف"}
                        className=" flex size-11 items-center justify-center rounded-full bg-[#BD1938] text-white transition hover:bg-[#a51430] active:scale-95"
                    >
                        {paused ? (
                            <HugeiconsIcon icon={PlayIcon} className="size-5 mr-0.5" />
                        ) : (
                            <HugeiconsIcon icon={PauseIcon} className="size-5" />
                        )}
                    </button>

                    {/* Forward */}
                    <button
                        type="button"
                        onClick={() => skip(15)}
                        disabled={!safeDuration}
                        aria-label="۱۵ ثانیه جلو"
                        className="text-[#BD1938] transition hover:opacity-70 disabled:opacity-40"
                    >
                        <div className="flex items-center gap-x-1">
                            <span>15</span>
                            <HugeiconsIcon icon={Forward02Icon} className="size-5" />
                        </div>
                    </button>

                </div>

                {/* Playlist */}
                <button
                    type="button"
                    onClick={onPlaylistClick}
                    disabled={!onPlaylistClick}
                    className="flex flex-col items-center gap-1 text-gray-500 transition hover:text-[#BD1938]disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <HugeiconsIcon icon={ListMusicIcon} className="size-5" />

                    <span className="text-xs">
                        فهرست
                    </span>
                </button>
            </div>
        </div>
    );
}
