import Link from "next/link"
import { cn } from "@/lib/cn"
import { fa } from "@/lib/format"

export default function Pagination({
    page, totalPages, basePath, params,
}: {
    page: number
    totalPages: number
    basePath: string
    params: Record<string, string | undefined>
}) {
    if (totalPages <= 1) return null

    const href = (p: number) => {
        const sp = new URLSearchParams()
        for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v)
        sp.set("page", String(p))
        return `${basePath}?${sp.toString()}`
    }

    const cls = "rounded-lg border border-gray-middle bg-white px-3 py-1.5 text-sm duration-150"

    return (
        <nav className="flex items-center justify-between mt-4" aria-label="صفحه‌بندی">
            <span className="text-xs text-foreground-2">
                صفحه‌ی {fa(page)} از {fa(totalPages)}
            </span>
            <div className="flex gap-2">
                {page > 1 ? (
                    <Link href={href(page - 1)} className={cn(cls, "hover:border-primary")}>قبلی</Link>
                ) : (
                    <span className={cn(cls, "opacity-40")}>قبلی</span>
                )}
                {page < totalPages ? (
                    <Link href={href(page + 1)} className={cn(cls, "hover:border-primary")}>بعدی</Link>
                ) : (
                    <span className={cn(cls, "opacity-40")}>بعدی</span>
                )}
            </div>
        </nav>
    )
}