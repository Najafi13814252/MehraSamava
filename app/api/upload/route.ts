
import { NextRequest, NextResponse } from "next/server"

import { getCurrentUser } from "@/lib/auth/session"
import {
    isUploadKind,
    saveUpload,
    UploadError,
} from "@/lib/storage"

export async function POST(request: NextRequest) {
    const user = await getCurrentUser()

    if (!user) {
        return NextResponse.json(
            { message: "ابتدا وارد شوید." },
            { status: 401 }
        )
    }

    if (user.role !== "ADMIN") {
        return NextResponse.json(
            { message: "دسترسی ندارید." },
            { status: 403 }
        )
    }

    const contentLength = Number(
        request.headers.get("content-length") ?? 0
    )

    // حداکثر حجم فایل صوتی کتاب 300MB است.
    // مقداری برای سربار multipart نیز در نظر گرفته شده است.
    if (
        contentLength > 301 * 1024 * 1024
    ) {
        return NextResponse.json(
            { message: "حجم درخواست بیش از حد مجاز است." },
            { status: 413 }
        )
    }

    let form: FormData

    try {
        form = await request.formData()
    } catch {
        return NextResponse.json(
            { message: "درخواست آپلود نامعتبر است." },
            { status: 400 }
        )
    }

    const file = form.get("file")
    const kind = form.get("kind")

    if (
        !(file instanceof File) ||
        !isUploadKind(kind)
    ) {
        return NextResponse.json(
            { message: "درخواست نامعتبر است." },
            { status: 400 }
        )
    }

    if (kind === "voice") {
        return NextResponse.json(
            {
                message:
                    "برای ارسال صدای مسابقه از مسیر اختصاصی مسابقه استفاده کنید.",
            },
            { status: 400 }
        )
    }

    try {
        const saved = await saveUpload(file, kind)

        return NextResponse.json({
            success: true,
            ...saved,
        })
    } catch (error) {
        if (error instanceof UploadError) {
            return NextResponse.json(
                { message: error.message },
                { status: 400 }
            )
        }

        console.error("Upload error:", error)

        return NextResponse.json(
            { message: "خطا در آپلود فایل." },
            { status: 500 }
        )
    }
}
