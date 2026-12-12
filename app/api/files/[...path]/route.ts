import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { fileResponse } from "@/lib/file-response";
import { resolveKey } from "@/lib/storage";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ path: string[] }> }
) {
    const { path: segments } = await params;

    const fullPath = segments.length === 2 ? resolveKey(segments.join("/")) : null;
    if (!fullPath) return new NextResponse(null, { status: 404 });

    const isImage = segments[0] === "images";

    if (!isImage) {
        const user = await getCurrentUser();
        if (user?.role !== "ADMIN") return new NextResponse(null, { status: 403 });
    }

    return fileResponse(
        request,
        fullPath,
        isImage ? "public, max-age=31536000, immutable" : "private, no-store"
    );
}