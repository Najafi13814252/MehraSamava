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