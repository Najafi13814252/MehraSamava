import "server-only";

import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";

import { CONTENT_TYPES } from "@/lib/storage";

export async function fileResponse(
    request: Request,
    fullPath: string,
    cacheControl: string
) {
    const info = await stat(fullPath).catch(() => null);
    if (!info?.isFile()) return new NextResponse(null, { status: 404 });

    const headers: Record<string, string> = {
        "Content-Type":
            CONTENT_TYPES[path.extname(fullPath).toLowerCase()] ??
            "application/octet-stream",
        "Accept-Ranges": "bytes",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": cacheControl,
    };

    const range = request.headers.get("range");

    if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match) return new NextResponse(null, { status: 416 });

        let start = match[1] ? Number(match[1]) : NaN;
        let end = match[2] ? Number(match[2]) : NaN;

        if (Number.isNaN(start)) {
            start = Math.max(0, info.size - end);
            end = info.size - 1;
        } else if (Number.isNaN(end) || end >= info.size) {
            end = info.size - 1;
        }

        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end < 0 || start > end || start >= info.size) {
            return new NextResponse(null, {
                status: 416,
                headers: { "Content-Range": `bytes */${info.size}` },
            });
        }

        return new NextResponse(
            Readable.toWeb(createReadStream(fullPath, { start, end })) as ReadableStream,
            {
                status: 206,
                headers: {
                    ...headers,
                    "Content-Range": `bytes ${start}-${end}/${info.size}`,
                    "Content-Length": String(end - start + 1),
                },
            }
        );
    }

    return new NextResponse(
        Readable.toWeb(createReadStream(fullPath)) as ReadableStream,
        { headers: { ...headers, "Content-Length": String(info.size) } }
    );
}
