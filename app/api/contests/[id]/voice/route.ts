
import { NextRequest, NextResponse } from "next/server"

import { getCurrentUser } from "@/lib/auth/session"
import { assertCanParticipate } from "@/lib/contest"
import { prisma } from "@/lib/prisma"
import {
    deleteUploads,
    saveUpload,
    UploadError,
} from "@/lib/storage"

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const user = await getCurrentUser()

    if (!user) {
        return NextResponse.json(
            { message: "ابتدا وارد حساب کاربری شوید." },
            { status: 401 }
        )
    }

    const { id: contestId } = await params

    try {
        await assertCanParticipate(user.id, contestId)
    } catch (error) {
        return NextResponse.json(
            {
                message:
                    error instanceof Error
                        ? error.message
                        : "امکان شرکت در مسابقه وجود ندارد.",
            },
            { status: 403 }
        )
    }

    const contentLength = Number(
        request.headers.get("content-length") ?? 0
    )

    if (contentLength > 21 * 1024 * 1024) {
        return NextResponse.json(
            { message: "حجم فایل صوتی بیش از حد مجاز است." },
            { status: 413 }
        )
    }

    let form: FormData

    try {
        form = await request.formData()
    } catch {
        return NextResponse.json(
            { message: "درخواست ارسال فایل نامعتبر است." },
            { status: 400 }
        )
    }

    const file = form.get("file")

    if (!(file instanceof File)) {
        return NextResponse.json(
            { message: "فایل صوتی ارسال نشده است." },
            { status: 400 }
        )
    }

    const existing = await prisma.contestEntry.findUnique({
        where: {
            contestId_userId: {
                contestId,
                userId: user.id,
            },
        },
        include: {
            winner: true,
        },
    })

    if (existing?.winner) {
        return NextResponse.json(
            {
                message:
                    "پس از برنده شدن امکان تغییر فایل صوتی وجود ندارد.",
            },
            { status: 409 }
        )
    }

    let uploaded: Awaited<ReturnType<typeof saveUpload>>

    try {
        uploaded = await saveUpload(file, "voice")
    } catch (error) {
        if (error instanceof UploadError) {
            return NextResponse.json(
                { message: error.message },
                { status: 400 }
            )
        }

        console.error("Contest voice upload error:", error)

        return NextResponse.json(
            { message: "خطا در آپلود فایل صوتی." },
            { status: 500 }
        )
    }

    try {
        await prisma.contestEntry.upsert({
            where: {
                contestId_userId: {
                    contestId,
                    userId: user.id,
                },
            },

            create: {
                contestId,
                userId: user.id,
                voiceUrl: uploaded.url,
                voiceKey: uploaded.key,
                voiceStatus: "PENDING",
            },

            update: {
                voiceUrl: uploaded.url,
                voiceKey: uploaded.key,
                voiceStatus: "PENDING",
            },
        })
    } catch (error) {
        await deleteUploads([uploaded.key])

        console.error("Contest entry save error:", error)

        return NextResponse.json(
            { message: "ثبت فایل صوتی در سیستم انجام نشد." },
            { status: 500 }
        )
    }

    // بعد از ثبت موفق فایل جدید، فایل قبلی حذف می‌شود.
    if (existing?.voiceKey) {
        await deleteUploads([existing.voiceKey])
    }

    return NextResponse.json({
        success: true,
        message: "فایل صوتی با موفقیت ارسال شد.",
    })
}
