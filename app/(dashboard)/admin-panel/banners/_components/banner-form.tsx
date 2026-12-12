"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { uploadFile } from "@/lib/upload-client"
import { createBanner } from "@/app/actions/banners"

type UploadedImage = {
    url: string
    key: string
}

export default function BannerForm() {
    const [title, setTitle] = useState("")
    const [link, setLink] = useState("")
    const [image, setImage] = useState<UploadedImage | null>(null)
    const [error, setError] = useState("")
    const [isUploading, setIsUploading] = useState(false)
    const [pending, startTransition] = useTransition()

    async function handleImageUpload(file: File) {
        setError("")
        setImage(null)
        setIsUploading(true)

        try {
            const uploaded = await uploadFile(file, "images")

            setImage({
                url: uploaded.url,
                key: uploaded.key,
            })
        } catch (e) {
            setError(
                e instanceof Error
                    ? e.message
                    : "خطا در آپلود تصویر"
            )
        } finally {
            setIsUploading(false)
        }
    }

    function submit() {
        setError("")

        if (!title.trim()) {
            setError("عنوان بنر را وارد کنید.")
            return
        }

        if (!image) {
            setError("ابتدا تصویر بنر را آپلود کنید.")
            return
        }

        startTransition(async () => {
            try {
                const result = await createBanner({
                    title,
                    link,
                    imageUrl: image.url,
                    imageKey: image.key,
                })

                if (!result.ok) {
                    setError(result.message)
                    return
                }

                setTitle("")
                setLink("")
                setImage(null)
            } catch {
                setError("خطا در ثبت بنر.")
            }
        })
    }

    const busy = pending || isUploading

    return (
        <div className="bg-white border border-gray-middle rounded-lg p-4 space-y-4">
            <h2 className="font-bold text-sm">بنر جدید</h2>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-primary rounded-lg py-6 cursor-pointer hover:bg-gray-light duration-150 relative overflow-hidden">
                {image ? (
                    <Image
                        src={image.url}
                        alt="پیش‌نمایش بنر"
                        width={600}
                        height={450}
                        className="w-full h-auto object-cover"
                    />
                ) : (
                    <div className="flex items-center gap-x-2 text-primary">
                        <HugeiconsIcon
                            icon={Image01Icon}
                            className="size-5"
                        />

                        <span className="text-sm font-bold">
                            {isUploading
                                ? "در حال آپلود..."
                                : "انتخاب تصویر بنر"}
                        </span>
                    </div>
                )}

                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={busy}
                    onChange={(e) => {
                        const file = e.target.files?.[0]
                        e.target.value = ""

                        if (file) {
                            void handleImageUpload(file)
                        }
                    }}
                />
            </label>

            <div className="grid md:grid-cols-2 gap-3">
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="عنوان بنر"
                    disabled={busy}
                    className="bg-gray-light border border-gray-middle rounded-lg py-2 px-3 outline-none focus:border-gray-400 text-sm"
                />

                <input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="لینک (اختیاری)"
                    dir="ltr"
                    disabled={busy}
                    className="bg-gray-light border border-gray-middle rounded-lg py-2 px-3 outline-none focus:border-gray-400 text-sm"
                />
            </div>

            {error && (
                <p role="alert" className="text-sm text-red-500">
                    {error}
                </p>
            )}

            <Button onClick={submit} disabled={busy}>
                {pending
                    ? "در حال ثبت..."
                    : isUploading
                        ? "در حال آپلود..."
                        : "ثبت بنر"}
            </Button>
        </div>
    )
}
