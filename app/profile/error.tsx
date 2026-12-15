"use client"
import RouteError from "@/components/feedback/route-error"
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) { return <RouteError retry={retry} title="حساب کاربری بارگذاری نشد" href="/library" action="دیدن کتاب‌ها" /> }
