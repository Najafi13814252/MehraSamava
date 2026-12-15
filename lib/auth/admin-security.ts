import "server-only"
import { createHash, createHmac, timingSafeEqual } from "node:crypto"

function adminSecret(mobile: string): string | null {
    try {
        const secrets: unknown = JSON.parse(process.env.ADMIN_TOTP_SECRETS || "{}")
        if (!secrets || typeof secrets !== "object" || Array.isArray(secrets)) return null
        const secret = (secrets as Record<string, unknown>)[mobile]
        return typeof secret === "string" && /^[A-Z2-7]{32,128}$/.test(secret) ? secret : null
    } catch { return null }
}

export function adminAuthVersion(mobile: string): string | null {
    const allowed = (process.env.ADMIN_PHONE_NUMBERS ?? process.env.ADMIN_PHONE_NUMBER ?? "").split(",").map(v => v.trim())
    const secret = adminSecret(mobile)
    if (!allowed.includes(mobile) || !secret) return null
    return createHash("sha256").update(`admin-mfa-v1:${mobile}:${secret}`).digest("hex")
}

function decodeBase32(secret: string) {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
    let bits = ""
    for (const char of secret) bits += alphabet.indexOf(char).toString(2).padStart(5, "0")
    return Buffer.from((bits.match(/.{8}/g) ?? []).map(byte => parseInt(byte, 2)))
}

export function totpAt(secret: string, step: number) {
    const counter = Buffer.alloc(8)
    counter.writeBigUInt64BE(BigInt(step))
    const hash = createHmac("sha1", decodeBase32(secret)).update(counter).digest()
    const offset = hash[hash.length - 1] & 15
    return ((hash.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).toString().padStart(6, "0")
}

export function verifyAdminTotp(mobile: string, code: string | undefined, now = Date.now()): number | null {
    const secret = adminSecret(mobile)
    if (!adminAuthVersion(mobile) || !secret || !code || !/^\d{6}$/.test(code)) return null
    const step = Math.floor(now / 30_000)
    for (const candidate of [step, step - 1, step + 1]) {
        if (candidate >= 0 && timingSafeEqual(Buffer.from(totpAt(secret, candidate)), Buffer.from(code))) return candidate
    }
    return null
}
