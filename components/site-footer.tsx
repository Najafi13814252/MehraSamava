import Link from "next/link"

export default function SiteFooter() {
    return <footer className="mt-auto border-t border-gray-middle bg-gray-light"><div className="page-shell flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="font-bold">خط صوتی</p><p className="mt-1 text-xs leading-6 text-foreground-2">باشگاه کتاب صوتی؛ همراه رفت‌وآمدهای هر روزتان</p></div>
        <nav aria-label="پیوندهای پایین صفحه" className="flex flex-wrap gap-5 text-sm"><Link href="/library">کتاب‌های صوتی</Link><Link href="/contest">مسابقه</Link><Link href="/#questions">راهنمای استفاده</Link></nav>
    </div></footer>
}
