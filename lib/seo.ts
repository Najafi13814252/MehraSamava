import type { Metadata } from "next"

export const siteName = "خط صوتی"
export const siteTitle = "خط صوتی | باشگاه کتاب صوتی مترو"
export const siteDescription = "با باشگاه کتاب صوتی مترو همراه شوید؛ کتاب‌های صوتی سماوا را بشناسید، کتاب دلخواهتان را تهیه کنید و در مسیر رفت‌وآمد به شنیدن و مسابقه کتاب بپردازید."

export function siteUrl(path = "/") {
    return new URL(path, process.env.APP_URL || "https://metro.mehracard.ir").toString()
}

export function publicMetadata(title: string, description: string, path: string, image = "/social-card.png"): Metadata {
    return {
        title: title === siteTitle ? { absolute: title } : title,
        description,
        alternates: { canonical: siteUrl(path) },
        openGraph: {
            type: "website", locale: "fa_IR", siteName,
            title, description, url: siteUrl(path),
            images: [{ url: siteUrl(image), alt: title, ...(image === "/social-card.png" ? { width: 1200, height: 630 } : {}) }],
        },
        twitter: { card: "summary_large_image", title, description, images: [siteUrl(image)] },
    }
}

export function privateMetadata(title: string, description: string): Metadata {
    return { title, description, openGraph: { title, description, siteName, locale: "fa_IR", type: "website", images: [{ url: siteUrl("/social-card.png"), alt: siteTitle }] }, twitter: { card: "summary_large_image", title, description, images: [siteUrl("/social-card.png")] }, robots: { index: false, follow: false, googleBot: { index: false, follow: false } } }
}

// Escape HTML delimiters so catalog text cannot break out of a JSON-LD script.
export function serializeJsonLd(value: unknown) {
    return JSON.stringify(value).replace(/</g, "\\u003c")
}
