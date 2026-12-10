export function getAudioDuration(file: File): Promise<number> {
    return new Promise((resolve) => {
        const url = URL.createObjectURL(file)
        const audio = new Audio(url)
        const done = (v: number) => { URL.revokeObjectURL(url); resolve(v) }
        audio.addEventListener("loadedmetadata", () => done(Math.round(audio.duration) || 0))
        audio.addEventListener("error", () => done(0))
    })
}

export function formatDuration(sec: number) {
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60)
    const s = sec % 60
    const pad = (n: number) => String(n).padStart(2, "0")
    return (h ? `${h}:` : "") + `${pad(m)}:${pad(s)}`
}