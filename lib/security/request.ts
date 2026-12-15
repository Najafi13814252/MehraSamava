import "server-only"
import { NextResponse } from "next/server"

export class RequestError extends Error {
    constructor(public status: number, message: string, public retryAfter?: number) {
        super(message)
    }
}

export function requestError(error: unknown) {
    if (!(error instanceof RequestError)) return null
    return NextResponse.json({ message: error.message, success: false }, {
        status: error.status,
        headers: { "Cache-Control": "no-store", ...(error.retryAfter ? { "Retry-After": String(error.retryAfter) } : {}) },
    })
}

export function assertSameOrigin(request: Request) {
    const expected = process.env.APP_URL
    if (!expected || request.headers.get("origin") !== new URL(expected).origin ||
        request.headers.get("sec-fetch-site") === "cross-site") {
        throw new RequestError(403, "مبدأ درخواست معتبر نیست.")
    }
}

export async function readBody(request: Request, maxBytes: number) {
    const length = request.headers.get("content-length")
    if (length !== null && (!/^\d+$/.test(length) || Number(length) > maxBytes)) {
        throw new RequestError(413, "حجم درخواست بیش از حد مجاز است.")
    }
    if (!request.body) return new Uint8Array()
    const reader = request.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    try {
        while (true) {
            const { value, done } = await reader.read()
            if (done) break
            size += value.byteLength
            if (size > maxBytes) {
                void reader.cancel().catch(() => {})
                throw new RequestError(413, "حجم درخواست بیش از حد مجاز است.")
            }
            chunks.push(value)
        }
    } finally { reader.releaseLock() }
    const result = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.byteLength }
    return result
}

export async function readJson(request: Request, maxBytes = 16 * 1024) {
    assertSameOrigin(request)
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
        throw new RequestError(415, "نوع درخواست معتبر نیست.")
    }
    const bytes = await readBody(request, maxBytes)
    try { return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown }
    catch { throw new RequestError(400, "اطلاعات ارسالی نامعتبر است.") }
}

// Callback routes deliberately do not require Origin: the bank posts cross-site.
export async function readForm(request: Request, maxBytes: number) {
    const type = request.headers.get("content-type") ?? ""
    if (!/^(multipart\/form-data;|application\/x-www-form-urlencoded(?:;|$))/i.test(type)) {
        throw new RequestError(415, "نوع درخواست معتبر نیست.")
    }
    const bytes = await readBody(request, maxBytes)
    try { return await new Response(bytes, { headers: { "Content-Type": type } }).formData() }
    catch { throw new RequestError(400, "درخواست نامعتبر است.") }
}
