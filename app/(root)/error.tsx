"use client"
import RouteError from "@/components/feedback/route-error"
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) { return <RouteError retry={retry} title="پیشنهادهای باشگاه بارگذاری نشد" href="/library" action="دیدن کتاب‌ها" /> }
