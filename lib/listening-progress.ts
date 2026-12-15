export type ListeningProgress = { bookId: string; title: string; chapterId: string; chapterTitle: string; time: number; updatedAt: number }
export const progressKey = (userId: string) => `mehra:listening:${userId}`

export function parseProgress(raw: string | null): ListeningProgress | null {
    try {
        const value = JSON.parse(raw || "null")
        if (!value || ![value.bookId, value.title, value.chapterId, value.chapterTitle].every(v => typeof v === "string" && v.length > 0 && v.length < 500) || !/^[\w-]+$/.test(value.bookId) || !/^[\w-]+$/.test(value.chapterId) || !Number.isFinite(value.time) || value.time < 0 || !Number.isFinite(value.updatedAt)) return null
        return value
    } catch { return null }
}

export function readProgress(userId: string) {
    try { return typeof window === "undefined" ? null : window.localStorage.getItem(progressKey(userId)) } catch { return null }
}

export function saveProgress(userId: string, progress: ListeningProgress) {
    try {
        window.localStorage.setItem(progressKey(userId), JSON.stringify(progress))
        window.dispatchEvent(new Event("listening-progress"))
    } catch { /* Playback still works when browser storage is unavailable. */ }
}
