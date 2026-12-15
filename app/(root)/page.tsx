import { publicMetadata, serializeJsonLd, siteDescription, siteTitle, siteUrl } from "@/lib/seo"

export const metadata = publicMetadata(siteTitle, siteDescription, "/")

import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { connection } from "next/server"
import { getBooks } from "@/data/book"
import { getActiveBanners } from "@/data/banner"
import { getMyLibraryBooks } from "@/data/users"
import { getCurrentUser } from "@/lib/auth/session"
import { prisma } from "@/lib/prisma"
import { getFinalPrice } from "@/lib/payment/pricing"
import { formatDuration } from "@/lib/audio"
import { buttonVariants } from "@/components/ui/button"
import BookTile from "@/components/book-tile"
import EmptyState from "@/components/feedback/empty-state"
import PageLoading from "@/components/feedback/page-loading"
import ResumeListening from "@/components/resume-listening"

async function HomeContent() {
    await connection()
    const [books, banners, user] = await Promise.all([getBooks(), getActiveBanners(), getCurrentUser()])
    const owned = user ? await getMyLibraryBooks() : []
    const featured = books[0]
    const now = new Date()
    const contest = await prisma.contest.findFirst({ where: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } }, orderBy: { startsAt: "desc" }, select: { title: true, endsAt: true, book: { select: { title: true } } } })
    return <div className="space-y-12 sm:space-y-16">
        {user && <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">سلام {user.name}، خوش آمدید</h2><Link className="text-sm text-primary" href="/profile/my-library">کتابخانه من ←</Link></div><ResumeListening userId={user.id} fallbackBook={owned?.[0]} /></div>}
        <section className="home-hero">
            <div className="space-y-6"><p className="eyebrow">باشگاه کتاب صوتی سماوا و مترو تهران</p><h1>مسیر هر روز،<br /><span className="text-primary">یک داستان تازه.</span></h1><p className="max-w-lg text-base leading-8 text-foreground-1">زمان رفت‌وآمد، فرصتی برای شنیدن است. کتاب همراهتان را انتخاب کنید، فصل‌به‌فصل گوش بدهید و در مسابقهٔ آن شرکت کنید.</p><div className="flex flex-wrap gap-3"><Link href={featured ? `/library/${featured.id}` : "/library"} className={buttonVariants({ size: "lg" })}>انتخاب کتاب و شروع شنیدن</Link><Link href="#how-it-works" className={buttonVariants({ variant: "outline", size: "lg" })}>چطور همراه شویم؟</Link></div><p className="text-xs leading-6 text-foreground-2">معرفی و جزئیات کتاب‌ها را بدون ثبت‌نام ببینید.</p></div>
            {featured ? <Link href={`/library/${featured.id}`} className="featured-book"><div className="relative mx-auto aspect-[3/4] w-36 sm:w-48"><Image src={featured.imageUrl} alt={`جلد ${featured.title}`} fill priority sizes="200px" className="rounded-xl object-cover shadow-lg" /></div><div className="mt-5 space-y-2 text-center"><span className="eyebrow">پیشنهاد این دوره</span><h2 className="text-xl font-bold">{featured.title}</h2><p className="text-xs text-foreground-2">با صدای {featured.narrator} · {formatDuration(featured.durationSec)}</p><p className="font-bold text-primary">{getFinalPrice(featured).toLocaleString("fa-IR")} تومان {featured.discount > 0 && <span className="text-xs">· {featured.discount.toLocaleString("fa-IR")}٪ تخفیف</span>}</p><span className="block text-sm">آشنایی با کتاب ←</span></div></Link> : <EmptyState title="به‌زودی همراه تازه‌ای معرفی می‌کنیم" description="کتاب دورهٔ بعد هنوز منتشر نشده است. راهنمای باشگاه را در ادامه ببینید." />}
        </section>
        <section id="how-it-works" className="space-y-6"><div className="section-heading"><p className="eyebrow">از اولین انتخاب تا آخرین فصل</p><h2>سه قدم تا همراهی با کتاب</h2></div><ol className="grid gap-4 md:grid-cols-3">{[["۱", "کتابتان را انتخاب کنید", "معرفی، گوینده، مدت و قیمت کتاب‌ها را ببینید."], ["۲", "در مسیر گوش بدهید", "بعد از خرید، فصل‌های کتاب در کتابخانهٔ شما هستند."], ["۳", "در مسابقه شرکت کنید", "شرایط دوره را ببینید و روش شرکتتان را انتخاب کنید."]].map(([n,t,d])=><li key={n} className="rounded-2xl border border-gray-middle bg-white p-6"><span className="mb-4 inline-flex size-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">{n}</span><h3 className="font-bold">{t}</h3><p className="mt-2 text-sm leading-7 text-foreground-2">{d}</p></li>)}</ol></section>
        <section className="space-y-6"><div className="flex items-end justify-between gap-4"><div className="section-heading"><p className="eyebrow">همراه بعدی شما</p><h2>کتاب‌های صوتی باشگاه</h2></div><Link href="/library" className="shrink-0 text-sm text-primary">همهٔ کتاب‌ها ←</Link></div>{books.length ? <div className="book-grid">{books.slice(0,4).map(book=><BookTile key={book.id} book={book} />)}</div> : <EmptyState title="هنوز کتابی منتشر نشده است" description="پس از انتشار، کتاب‌ها همراه با قیمت و مشخصات در این بخش نمایش داده می‌شوند." />}</section>
        <section className="flex flex-col justify-between gap-6 rounded-3xl bg-primary/5 p-6 sm:flex-row sm:items-center sm:p-9"><div className="space-y-3"><p className="eyebrow">بعد از شنیدن، نوبت شماست</p><h2 className="text-xl font-bold">{contest?.title ?? "مسابقهٔ باشگاه کتاب صوتی"}</h2><p className="max-w-xl text-sm leading-7 text-foreground-1">{contest ? `برای شرکت، کتاب «${contest.book.title}» را تهیه کنید. مهلت شرکت تا ${contest.endsAt.toLocaleDateString("fa-IR", { timeZone: "Asia/Tehran" })} است.` : "در حال حاضر مسابقهٔ فعالی نداریم. کتابتان را انتخاب کنید و برای دورهٔ بعد همراه ما باشید."}</p></div><Link href="/contest" className={buttonVariants({ variant: "outline", size: "lg" })}>شرایط و جزئیات مسابقه</Link></section>
        {banners.length > 0 && <section aria-label="تازه‌های باشگاه" className="grid gap-4 sm:grid-cols-2">{banners.slice(0,2).map(b=><Link href={b.link || "/library"} key={b.id} className="flex items-center gap-4 rounded-2xl border border-gray-middle p-4"><div className="relative size-20 shrink-0 overflow-hidden rounded-xl"><Image src={b.imageUrl} alt="" fill sizes="80px" className="object-cover" /></div><div><p className="font-bold">{b.title}</p><span className="mt-2 block text-sm text-primary">مشاهدهٔ جزئیات ←</span></div></Link>)}</section>}
        <section id="questions" className="mx-auto max-w-3xl space-y-5"><div className="section-heading"><p className="eyebrow">پیش از شروع</p><h2>پرسش‌های شما</h2></div>{[["چطور کتاب را دریافت کنم؟", "کتاب را به سبد اضافه کنید، با شماره موبایل وارد شوید و پرداخت را انجام دهید. پس از تأیید پرداخت، از بخش کتابخانه من به فصل‌ها دسترسی دارید."], ["آیا برای دیدن کتاب‌ها باید وارد شوم؟", "خیر. معرفی کتاب‌ها بدون ورود قابل مشاهده است؛ برای خرید، پخش نسخهٔ کامل و ثبت شرکت در مسابقه باید وارد شوید."], ["اگر پرداخت نامشخص ماند چه کنم؟", "تراکنش را در حساب کاربری و تاریخچه پرداخت‌ها بررسی کنید. اگر مبلغ کسر شده، تا روشن‌شدن وضعیت از پرداخت مجدد خودداری کنید."], ["چطور در مسابقه شرکت کنم؟", "ابتدا کتاب مربوط به دوره را بخرید. در صفحهٔ مسابقه، زمان و شرایط را ببینید؛ سپس ارسال صوت یا پاسخ به سؤال‌ها را انتخاب کنید. پس از ثبت نهایی، تغییر روش ممکن نیست."]].map(([q,a])=><details key={q} className="rounded-xl border border-gray-middle p-5"><summary className="cursor-pointer font-medium">{q}</summary><p className="mt-3 text-sm leading-8 text-foreground-2">{a}</p></details>)}</section>
    </div>
}

export default function Home() {
    return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@type": "WebSite", name: "خط صوتی", alternateName: "باشگاه کتاب صوتی مترو", url: siteUrl(), inLanguage: "fa-IR" }) }} /><Suspense fallback={<PageLoading cards label="در حال آماده‌سازی پیشنهادهای باشگاه…" />}><HomeContent /></Suspense></>
}
