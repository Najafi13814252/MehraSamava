// Only return to known local product pages; never trust a URL from the query string.
export function safeReturnTo(value: string | null | undefined, fallback = "/library") {
    if (!value || /[\\\u0000-\u0020]/.test(value) || value.startsWith("//")) return fallback
    if (!value.startsWith("/")) return fallback
    try {
        const url = new URL(value, "http://local.invalid")
        if (url.origin !== "http://local.invalid" || /%2f|%5c/i.test(url.pathname)) return fallback
        if (url.pathname === "/" || /^\/(library|cart|checkout|contest|profile|admin-panel)(\/|$)/.test(url.pathname)) return url.pathname + url.search + url.hash
    } catch { /* Invalid destinations return to the catalog. */ }
    return fallback
}

export function loginHref(destination: string) {
    return `/login?next=${encodeURIComponent(safeReturnTo(destination))}`
}
