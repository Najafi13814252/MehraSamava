
"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { errorMessage } from "@/lib/ui-error"
import { Mic01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

export default function SendVoice({
    contestId,
}: {
    contestId: string
}) {
    const [file, setFile] = useState<File | null>(null)
    const [uploading, setUploading] = useState(false)
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")

    async function submit() {
        if (!file) {
            setError("ابتدا فایل صوتی را انتخاب کنید.")
            return
        }

        setError("")
        setMessage("")
        setUploading(true)

        try {
            const form = new FormData()
            form.append("file", file)

            const response = await fetch(
                `/api/contests/${contestId}/voice`,
                {
                    method: "POST",
                    body: form,
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message ?? "خطا در ارسال فایل صوتی."
                )
            }

            setMessage(data.message)
            setFile(null)
        } catch (e) {
            setError(errorMessage(e, "ارتباط برقرار نشد. فایل انتخاب‌شده حفظ شده است؛ دوباره تلاش کنید."))
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="space-y-4">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-primary rounded-lg focus-within:outline-2 focus-within:outline-primary py-4 cursor-pointer hover:bg-muted/50 transition">
                <div className="flex items-center gap-x-2 text-primary">
                    <HugeiconsIcon
                        icon={Mic01Icon}
                        className="size-5"
                    />

                    <span className="text-sm font-bold">
                        انتخاب فایل صوتی
                    </span>
                </div>

                <input
                    type="file"
                    accept="audio/mpeg,audio/wav,audio/mp4,audio/x-m4a"
                    className="sr-only"
                    disabled={uploading}
                    onChange={(e) => {
                        const selected =
                            e.target.files?.[0] ?? null

                        e.target.value = ""

                        setError("")
                        setMessage("")
                        setFile(selected)
                    }}
                />
            </label>

            <p className="text-xs leading-6 text-foreground-2">فرمت MP3، WAV یا M4A؛ حداکثر حجم ۲۰ مگابایت. پس از ثبت، امکان تغییر روش شرکت وجود ندارد.</p>

            {file && (
                <div className="bg-muted rounded-lg p-3 space-y-1">
                    <p className="text-sm font-medium break-all">
                        {file.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                        حجم فایل:{" "}
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                </div>
            )}

            {error && (
                <p role="alert" className="text-sm text-red-500">
                    {error}
                </p>
            )}

            {message && (
                <p role="status" className="text-sm text-green-600">
                    {message}
                </p>
            )}

            <div className="mt-6 w-full">
                <Button
                    className="w-full"
                    onClick={submit}
                    disabled={!file || uploading}
                >
                    {uploading
                        ? "در حال ارسال..."
                        : "ارسال فایل صوتی"}
                </Button>
            </div>
        </div>
    )
}
