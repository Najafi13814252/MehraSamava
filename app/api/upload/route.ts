import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { isUploadKind, saveUpload, UploadError } from "@/lib/storage";

export async function POST(request: NextRequest) {
    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ message: "ابتدا وارد شوید." }, { status: 401 });
    }

    const form = await request.formData();
    const file = form.get("file");
    const kind = form.get("kind");

    if (!(file instanceof File) || !isUploadKind(kind)) {
        return NextResponse.json({ message: "درخواست نامعتبر است." }, { status: 400 });
    }

    if (kind !== "voice" && user.role !== "ADMIN") {
        return NextResponse.json({ message: "دسترسی ندارید." }, { status: 403 });
    }

    try {
        const saved = await saveUpload(file, kind);
        return NextResponse.json({ success: true, ...saved });
    } catch (error) {
        if (error instanceof UploadError) {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        console.error("Upload error:", error);
        return NextResponse.json({ message: "خطا در آپلود فایل." }, { status: 500 });
    }
}

