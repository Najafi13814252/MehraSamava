"use client"
import RouteError from "@/components/feedback/route-error"
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) { return <RouteError retry={retry} title="کتاب‌های صوتی بارگذاری نشد" href="/library" action="بازگشت به کتاب‌ها" /> }
