"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { useUploadThing } from "@/lib/uploadthing"
import { createBanner } from "@/app/actions/banners"

export default function BannerForm() {
    const [title, setTitle] = useState("")
    const [link, setLink] = useState("")
    const [image, setImage] = useState<{ url: string; key: string } | null>(null)
    const [error, setError] = useState("")
    const [pending, startTransition] = useTransition()

    const { startUpload, isUploading } = useUploadThing("bannerImage", {
        onClientUploadComplete: (res) => {
            const file = res[0]
            setImage({ url: file.serverData.url, key: file.serverData.key })
        },
        onUploadError: (e) => setError(e.message),
    })

    function submit() {
        setError("")
        if (!image) return setError("ابتدا تصویر را آپلود کنید.")

        startTransition(async () => {
            const result = await createBanner({
                title, link, imageUrl: image.url, imageKey: image.key,
            })
            if (!result.ok) return setError(result.message)
            setTitle(""); setLink(""); setImage(null)
        })
    }

    return (
        <div className="bg-white border border-gray-middle rounded-lg p-4 space-y-4">
            <h2 className="font-bold text-sm">بنر جدید</h2>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-primary rounded-lg py-6 cursor-pointer hover:bg-gray-light duration-150 relative overflow-hidden">
                {image ? (
                    <Image src={image.url} alt="پیش‌نمایش" width={600} height={200} className="w-full h-auto object-cover" />
                ) : (
                    <div className="flex items-center gap-x-2 text-primary">
                        <HugeiconsIcon icon={Image01Icon} className="size-5" />
                        <span className="text-sm font-bold">
                            {isUploading ? "در حال آپلود..." : "انتخاب تصویر بنر"}
                        </span>
                    </div>
                )}
                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={isUploading}
                    onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) startUpload([file])
                    }}
                />
            </label>

            <div className="grid md:grid-cols-2 gap-3">
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="عنوان بنر"
                    className="bg-gray-light border border-gray-middle rounded-lg py-2 px-3 outline-none focus:border-gray-400 text-sm"
                />
                <input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="لینک (اختیاری)"
                    dir="ltr"
                    className="bg-gray-light border border-gray-middle rounded-lg py-2 px-3 outline-none focus:border-gray-400 text-sm"
                />
            </div>

            {error && <p role="alert" className="text-sm text-red-500">{error}</p>}

            <Button onClick={submit} disabled={pending || isUploading}>
                {pending ? "در حال ثبت..." : "ثبت بنر"}
            </Button>
        </div>
    )
}