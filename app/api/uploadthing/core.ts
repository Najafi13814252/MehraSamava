import { createUploadthing, type FileRouter } from "uploadthing/next"
import { UploadThingError } from "uploadthing/server"
import { getCurrentUser } from "@/lib/auth/session"

const f = createUploadthing()

async function adminOnly() {
    const user = await getCurrentUser()
    if (!user || user.role !== "ADMIN") throw new UploadThingError("دسترسی غیرمجاز")
    return { userId: user.id }
}

async function loggedIn() {
    const user = await getCurrentUser()
    if (!user) throw new UploadThingError("ابتدا وارد شوید")
    return { userId: user.id }
}

export const ourFileRouter = {
    // بنرها
    bannerImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .middleware(adminOnly)
        .onUploadComplete(({ file }) => ({ url: file.ufsUrl, key: file.key })),

    // جلد کتاب
    bookCover: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .middleware(adminOnly)
        .onUploadComplete(({ file }) => ({ url: file.ufsUrl, key: file.key })),

    // فایل صوتی فصل‌ها (چندتایی)
    chapterAudio: f({ audio: { maxFileSize: "256MB", maxFileCount: 20 } })
        .middleware(adminOnly)
        .onUploadComplete(({ file }) => ({ url: file.ufsUrl, key: file.key, name: file.name })),

    // صوت شرکت‌کننده در مسابقه (کاربر عادی)
    contestVoice: f({ audio: { maxFileSize: "16MB", maxFileCount: 1 } })
        .middleware(loggedIn)
        .onUploadComplete(({ file }) => ({ url: file.ufsUrl, key: file.key })),
} satisfies FileRouter

export type OurFileRouter = typeof ourFileRouter