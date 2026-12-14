import {
    createHmac,
    randomInt,
    timingSafeEqual,
} from "node:crypto";

function getOtpSecret(): string {
    const secret = process.env.OTP_SECRET;

    if (!secret) {
        throw new Error("OTP_SECRET is not configured");
    }

    return secret;
}

export function generateOtp(): string {
    return randomInt(100000, 1000000).toString();
}

export function hashOtp(
    mobile: string,
    code: string
): string {
    return createHmac("sha256", getOtpSecret())
        .update(`${mobile}:${code}`)
        .digest("hex");
}

export function verifyOtpHash(
    mobile: string,
    code: string,
    storedHash: string
): boolean {
    const incomingHash = Buffer.from(
        hashOtp(mobile, code),
        "hex"
    );

    const savedHash = Buffer.from(storedHash, "hex");

    return (
        incomingHash.length === savedHash.length &&
        timingSafeEqual(incomingHash, savedHash)
    );
}