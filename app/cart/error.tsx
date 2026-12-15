"use client"
import RouteError from "@/components/feedback/route-error"
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) { return <RouteError retry={retry} title="سبد خرید بارگذاری نشد" href="/library" action="انتخاب کتاب" /> }
