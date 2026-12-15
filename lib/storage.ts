import "server-only"

import { randomUUID } from "node:crypto"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
import sharp from "sharp"
import { createWriteStream } from "node:fs"
import { mkdir, unlink, statfs } from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"
import { pipeline } from "node:stream/promises"

const run = promisify(execFile)

async function validateAudio(filename: string, ext: string) {
    const { stdout } = await run(process.env.FFPROBE_PATH ?? "ffprobe", [
        "-v", "error", "-protocol_whitelist", "file,pipe", "-format_whitelist", ext === ".mp3" ? "mp3" : ext === ".wav" ? "wav" : "mov", "-show_entries",
        "format=format_name,duration:stream=codec_type:stream_disposition=attached_pic", "-of", "json", filename,
    ], { timeout: 15_000, maxBuffer: 64 * 1024, windowsHide: true })
    const info = JSON.parse(stdout) as { format?: { format_name?: string; duration?: string }; streams?: { codec_type?: string; disposition?: { attached_pic?: number } }[] }
    const formats = ext === ".mp3" ? ["mp3"] : ext === ".wav" ? ["wav"] : ["mov", "mp4", "m4a"]
    if (!info.format?.format_name?.split(",").some(f => formats.includes(f)) ||
        !Number.isFinite(Number(info.format.duration)) || Number(info.format.duration) <= 0 ||
        !info.streams?.some(s => s.codec_type === "audio") ||
        info.streams.some(s => s.codec_type !== "audio" && s.disposition?.attached_pic !== 1)) {
        throw new UploadError("محتوای فایل صوتی معتبر نیست.")
    }
}

export const UPLOAD_ROOT = path.resolve(
    /*turbopackIgnore: true*/
    process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads")
)

const MB = 1024 * 1024

export const UPLOAD_RULES = {
    images: {
        maxSize: 5 * MB,
        types: {
            "image/jpeg": ".jpg",
            "image/png": ".png",
            "image/webp": ".webp",
        },
    },

    audio: {
        maxSize: 300 * MB,
        types: {
            "audio/mpeg": ".mp3",
            "audio/mp4": ".m4a",
            "audio/x-m4a": ".m4a",
            "audio/wav": ".wav",
        },
    },

    voice: {
        maxSize: 20 * MB,
        types: {
            "audio/mpeg": ".mp3",
            "audio/mp4": ".m4a",
            "audio/x-m4a": ".m4a",
            "audio/wav": ".wav",
        },
    },
} as const

export type UploadKind = keyof typeof UPLOAD_RULES

export const CONTENT_TYPES: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".wav": "audio/wav",
}

export function isUploadKind(value: unknown): value is UploadKind {
    return (
        typeof value === "string" &&
        Object.prototype.hasOwnProperty.call(UPLOAD_RULES, value)
    )
}

export class UploadError extends Error {
    constructor(message: string) {
        super(message)
        this.name = "UploadError"
    }
}

export async function saveUpload(file: File, kind: UploadKind) {
    const rule = UPLOAD_RULES[kind]

    const ext = (
        rule.types as Record<string, string>
    )[file.type]

    if (!ext) {
        throw new UploadError("فرمت فایل مجاز نیست.")
    }

    if (file.size === 0 || file.size > rule.maxSize) {
        throw new UploadError("حجم فایل مجاز نیست.")
    }

    const dir = path.join(/*turbopackIgnore: true*/ UPLOAD_ROOT, kind)

    await mkdir(dir, { recursive: true })
    const disk = await statfs(dir)
    if (disk.bavail * disk.bsize < file.size + 100 * MB) {
        throw new UploadError("فضای کافی برای ذخیره فایل وجود ندارد.")
    }

    const filename = `${randomUUID()}${ext}`
    const fullPath = path.join(/*turbopackIgnore: true*/ dir, filename)

    try {
        let source: Readable
        if (kind === "images") {
            try {
                const format = ext === ".jpg" ? "jpeg" : ext === ".png" ? "png" : "webp"
                // Fully decode, limit decompression, strip metadata, and re-encode.
                const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 20_000_000, failOn: "warning" })
                if ((await image.metadata()).format !== format) throw new Error("MIME mismatch")
                const bytes = await image.rotate().toFormat(format).toBuffer()
                if (bytes.length > rule.maxSize) throw new Error("Image too large")
                source = Readable.from(bytes)
            } catch { throw new UploadError("محتوای تصویر معتبر نیست یا ابعاد آن بیش از حد مجاز است.") }
        } else {
            source = Readable.fromWeb(file.stream() as import("node:stream/web").ReadableStream)
        }
        await pipeline(
            source,
            createWriteStream(fullPath, { flags: "wx" })
        )
        if (kind !== "images") {
            try { await validateAudio(fullPath, ext) }
            catch { throw new UploadError("محتوای فایل صوتی معتبر نیست.") }
        }
    } catch (error) {
        await unlink(fullPath).catch(() => { })
        throw error
    }

    return {
        url: `/api/files/${kind}/${filename}`,
        key: `${kind}/${filename}`,
        name: file.name,
    }
}

const KEY_RE = /^(images|audio|voice)\/[\w-]+\.\w+$/

export function resolveKey(key: string) {
    if (!KEY_RE.test(key)) {
        return null
    }

    const fullPath = path.resolve(UPLOAD_ROOT, key)
    const relative = path.relative(UPLOAD_ROOT, fullPath)

    if (
        relative.startsWith("..") ||
        path.isAbsolute(relative)
    ) {
        return null
    }

    return fullPath
}

export async function deleteUploads(
    keys: (string | null | undefined)[]
) {
    await Promise.all(
        keys.map(async (key) => {
            if (!key) return

            const fullPath = resolveKey(key)
            if (!fullPath) return

            await unlink(fullPath).catch(() => { })
        })
    )
}
