export const fa = (n: number | bigint) => n.toLocaleString("fa-IR")

export const formatDateTime = (d: Date | null | undefined) =>
    d
        ? d.toLocaleString("fa-IR", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran" })
        : "—"

export function normalizeDigits(s: string) {
    return s
        .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
}

export function parsePage(value: string | undefined) {
    const n = Number(value)
    return Number.isInteger(n) && n > 0 ? n : 1
}

// مدت فصل: ۰۹:۲۲  (یا ۱:۰۵:۰۳ برای بیش از یک ساعت)
export function formatChapterDuration(totalSec: number) {
    const h = Math.floor(totalSec / 3600)
    const m = Math.floor((totalSec % 3600) / 60)
    const s = Math.floor(totalSec % 60)
    const two = (n: number) => n.toLocaleString("fa-IR", { minimumIntegerDigits: 2, useGrouping: false })

    return h > 0
        ? `${h.toLocaleString("fa-IR")}:${two(m)}:${two(s)}`
        : `${two(m)}:${two(s)}`
}

// مدت کل: ۲ ساعت و ۳۲ دقیقه
// ۳ ساعت و ۲۴ دقیقه
export function formatTotalDuration(totalSec: number) {
    const totalMinutes = Math.round(totalSec / 60)
    const h = Math.floor(totalMinutes / 60)
    const m = totalMinutes % 60

    const parts: string[] = []
    if (h > 0) parts.push(`${h.toLocaleString("fa-IR")} ساعت`)
    if (m > 0 || parts.length === 0) parts.push(`${m.toLocaleString("fa-IR")} دقیقه`)

    return parts.join(" و ")
}