"use client"

import { useTransition } from "react"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"

export default function RouteError({ retry, title = "این بخش فعلاً در دسترس نیست", description = "دریافت اطلاعات کامل نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.", href = "/", action = "بازگشت به خانه" }: {
    error?: unknown; retry: () => void; title?: string; description?: string; href?: string; action?: string
}) {
    const [pending, startTransition] = useTransition()
    return (
        <section role="alert" className="page-shell py-12">
            <div className="empty-state">
                <p className="eyebrow">مشکلی در دریافت اطلاعات پیش آمد</p>
                <h1 className="text-xl font-bold">{title}</h1>
                <p className="max-w-md text-sm leading-7 text-foreground-2">{description}</p>
                <div className="flex flex-wrap justify-center gap-3">
                    <Button disabled={pending} onClick={() => startTransition(retry)}>{pending ? "در حال تلاش مجدد…" : "تلاش مجدد"}</Button>
                    <Link href={href} className={buttonVariants({ variant: "outline" })}>{action}</Link>
                </div>
            </div>
        </section>
    )
}
