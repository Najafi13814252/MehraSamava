"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon, Mic01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { useUploadThing } from "@/lib/uploadthing"
import { getAudioDuration, formatDuration } from "@/lib/audio"
import type { BookInput } from "@/schemas/book"
import { saveBook } from "@/app/actions/books"

const inputClass =
    "bg-gray-light border border-gray-middle rounded-lg py-2 px-3 outline-none focus:border-gray-400 text-sm w-full"

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-xs text-foreground-1">{label}</label>
            {children}
        </div>
    )
}

export default function BookForm({
    initial,
    bookId,
}: {
    initial: BookInput
    bookId?: string
}) {
    const router = useRouter()
    const [form, setForm] = useState<BookInput>(initial)
    const [error, setError] = useState("")
    const [pending, start] = useTransition()

    const set = <K extends keyof BookInput>(key: K, value: BookInput[K]) =>
        setForm((f) => ({ ...f, [key]: value }))

    const cover = useUploadThing("bookCover", {
        onClientUploadComplete: (res) => {
            const f = res[0].serverData
            setForm((s) => ({ ...s, imageUrl: f.url, imageKey: f.key }))
        },
        onUploadError: (e) => setError(e.message),
    })

    const audio = useUploadThing("chapterAudio", {
        onUploadError: (e) => setError(e.message),
    })

    async function addChapters(files: File[]) {
        setError("")
        const durations = await Promise.all(files.map(getAudioDuration))
        const res = await audio.startUpload(files)
        if (!res) return

        setForm((s) => ({
            ...s,
            chapters: [
                ...s.chapters,
                ...res.map((r, i) => ({
                    title: r.name.replace(/\.[^.]+$/, ""),
                    audioKey: r.serverData.key,
                    audioName: r.name,
                    duration: durations[i] ?? 0,
                })),
            ],
        }))
    }

    function updateChapter(index: number, title: string) {
        setForm((s) => ({
            ...s,
            chapters: s.chapters.map((c, i) => (i === index ? { ...c, title } : c)),
        }))
    }

    function moveChapter(index: number, dir: -1 | 1) {
        setForm((s) => {
            const next = [...s.chapters]
            const target = index + dir
            if (target < 0 || target >= next.length) return s
                ;[next[index], next[target]] = [next[target], next[index]]
            return { ...s, chapters: next }
        })
    }

    function removeChapter(index: number) {
        setForm((s) => ({ ...s, chapters: s.chapters.filter((_, i) => i !== index) }))
    }

    function submit() {
        setError("")
        start(async () => {
            const result = await saveBook(form, bookId)
            if (!result.ok) return setError(result.message)
            router.push("/dashboard/books")
            router.refresh()
        })
    }

    const totalSec = form.chapters.reduce((s, c) => s + c.duration, 0)

    return (
        <div className="space-y-6 max-w-4xl">
            {/* اطلاعات پایه */}
            <section className="bg-white border border-gray-middle rounded-lg p-4 space-y-4">
                <h2 className="font-bold text-sm">اطلاعات کتاب</h2>

                <div className="grid md:grid-cols-[180px_1fr] gap-4">
                    <label className="relative aspect-3/3.5 flex flex-col items-center justify-center border-2 border-dashed border-primary rounded-lg cursor-pointer hover:bg-gray-light duration-150 overflow-hidden">
                        {form.imageUrl ? (
                            <Image src={form.imageUrl} alt="جلد" fill className="object-cover" />
                        ) : (
                            <div className="flex flex-col items-center gap-y-1 text-primary">
                                <HugeiconsIcon icon={Image01Icon} className="size-6" />
                                <span className="text-xs font-bold">
                                    {cover.isUploading ? "در حال آپلود..." : "جلد کتاب"}
                                </span>
                            </div>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={cover.isUploading}
                            onChange={(e) => {
                                const f = e.target.files?.[0]
                                if (f) cover.startUpload([f])
                            }}
                        />
                    </label>

                    <div className="grid sm:grid-cols-2 gap-3 content-start">
                        <div className="sm:col-span-2">
                            <Field label="عنوان">
                                <input className={inputClass} value={form.title} onChange={(e) => set("title", e.target.value)} />
                            </Field>
                        </div>
                        <Field label="نویسنده">
                            <input className={inputClass} value={form.author} onChange={(e) => set("author", e.target.value)} />
                        </Field>
                        <Field label="گوینده">
                            <input className={inputClass} value={form.narrator} onChange={(e) => set("narrator", e.target.value)} />
                        </Field>
                        <Field label="ناشر">
                            <input className={inputClass} value={form.publisher} onChange={(e) => set("publisher", e.target.value)} />
                        </Field>
                        <Field label="نشر صوتی">
                            <input className={inputClass} value={form.audioPublishing} onChange={(e) => set("audioPublishing", e.target.value)} />
                        </Field>
                    </div>
                </div>

                <Field label="توضیحات">
                    <textarea
                        rows={5}
                        className={inputClass}
                        value={form.description}
                        onChange={(e) => set("description", e.target.value)}
                    />
                </Field>

                <div className="grid sm:grid-cols-3 gap-3">
                    <Field label="قیمت (تومان)">
                        <input
                            type="number" min={0} dir="ltr" className={inputClass}
                            value={form.price}
                            onChange={(e) => set("price", Number(e.target.value))}
                        />
                    </Field>
                    <Field label="تخفیف (٪)">
                        <input
                            type="number" min={0} max={100} dir="ltr" className={inputClass}
                            value={form.discount}
                            onChange={(e) => set("discount", Number(e.target.value))}
                        />
                    </Field>
                    <Field label="شماره دوره">
                        <input
                            type="number" min={1} dir="ltr" className={inputClass}
                            value={form.period}
                            onChange={(e) => set("period", Number(e.target.value))}
                        />
                    </Field>
                </div>

                <label className="flex items-center gap-2 text-sm cursor-pointer w-fit">
                    <input
                        type="checkbox"
                        className="size-4 accent-primary"
                        checked={form.isPublished}
                        onChange={(e) => set("isPublished", e.target.checked)}
                    />
                    منتشر شود (در کتابخانه نمایش داده شود)
                </label>
            </section>

            {/* فصل‌ها */}
            <section className="bg-white border border-gray-middle rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="font-bold text-sm">فصل‌ها</h2>
                    <span className="text-xs text-foreground-2">
                        {form.chapters.length.toLocaleString("fa-IR")} فصل · مجموع {formatDuration(totalSec)}
                    </span>
                </div>

                <ol className="space-y-2">
                    {form.chapters.map((c, i) => (
                        <li key={c.audioKey} className="flex items-center gap-2 bg-gray-light border border-gray-middle rounded-lg p-2">
                            <span className="w-6 text-center text-xs text-foreground-2">{(i + 1).toLocaleString("fa-IR")}</span>
                            <input
                                className={inputClass + " bg-white"}
                                value={c.title}
                                onChange={(e) => updateChapter(i, e.target.value)}
                            />
                            <span dir="ltr" className="text-xs text-foreground-2 w-14 shrink-0 text-center">
                                {formatDuration(c.duration)}
                            </span>
                            <div className="flex gap-1 shrink-0">
                                <Button variant="user" size="icon-sm" type="button" onClick={() => moveChapter(i, -1)} disabled={i === 0} aria-label="بالا">↑</Button>
                                <Button variant="user" size="icon-sm" type="button" onClick={() => moveChapter(i, 1)} disabled={i === form.chapters.length - 1} aria-label="پایین">↓</Button>
                                <Button variant="outline" size="icon-sm" type="button" onClick={() => removeChapter(i)} aria-label="حذف">×</Button>
                            </div>
                        </li>
                    ))}
                </ol>

                <label className="flex items-center justify-center gap-x-2 border-2 border-dashed border-primary rounded-lg py-3 cursor-pointer hover:bg-gray-light duration-150 text-primary">
                    <HugeiconsIcon icon={Mic01Icon} className="size-5" />
                    <span className="text-sm font-bold">
                        {audio.isUploading ? "در حال آپلود فایل‌ها..." : "افزودن فایل صوتی فصل‌ها (چندتایی)"}
                    </span>
                    <input
                        type="file"
                        multiple
                        accept="audio/*"
                        className="hidden"
                        disabled={audio.isUploading}
                        onChange={(e) => {
                            const files = Array.from(e.target.files ?? [])
                            e.target.value = ""
                            if (files.length) addChapters(files)
                        }}
                    />
                </label>
            </section>

            {error && <p role="alert" className="text-sm text-red-500">{error}</p>}

            <div className="flex gap-2">
                <Button size="lg" onClick={submit} disabled={pending || cover.isUploading || audio.isUploading}>
                    {pending ? "در حال ذخیره..." : "ذخیره"}
                </Button>
                <Button variant="user" onClick={() => router.back()} type="button">انصراف</Button>
            </div>
        </div>
    )
}