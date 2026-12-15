"use client"
import RouteError from "@/components/feedback/route-error"
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) { return <RouteError retry={retry} title="وضعیت پرداخت بارگذاری نشد" href="/profile/payments" action="تاریخچه پرداخت‌ها" /> }
