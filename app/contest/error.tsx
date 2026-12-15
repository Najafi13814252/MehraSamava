"use client"
import RouteError from "@/components/feedback/route-error"
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) { return <RouteError retry={retry} title="اطلاعات مسابقه بارگذاری نشد" href="/library" action="دیدن کتاب‌ها" /> }
