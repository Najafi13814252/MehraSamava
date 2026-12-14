import "server-only"

import { randomUUID } from "node:crypto"
import { createWriteStream } from "node:fs"
import { mkdir, unlink } from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"
import { pipeline } from "node:stream/promises"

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

    const filename = `${randomUUID()}${ext}`
    const fullPath = path.join(/*turbopackIgnore: true*/ dir, filename)

    try {
        await pipeline(
            Readable.fromWeb(
                file.stream() as import("node:stream/web").ReadableStream
            ),
            createWriteStream(fullPath, { flags: "wx" })
        )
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
