import { connection } from "next/server"

import { getContestPageData } from "@/data/contest"
import ContestTabs from "./contest-tabs"
import EmptyState from "@/components/feedback/empty-state"
import { getCurrentUser } from "@/lib/auth/session"
import { hasPurchasedBook } from "@/data/order"
import { loginHref } from "@/lib/navigation"
import Link from "next/link"

export default async function ContestContent() {
    await connection()

    const {
        contest,
        entryMode,
        voiceStatus,
    } = await getContestPageData()

    if (!contest) {
        return (
            <EmptyState title="در حال حاضر مسابقه فعالی وجود ندارد" description="دورهٔ فعلی به پایان رسیده یا دورهٔ بعد هنوز شروع نشده است. تا آن زمان می‌توانید کتاب بعدی‌تان را انتخاب کنید." href="/library" action="دیدن کتاب‌های صوتی" />
        )
    }

    const user = await getCurrentUser()
    const owned = user && await hasPurchasedBook(user.id, contest.bookId)
    return <div className="mx-auto max-w-3xl space-y-6">
        <section className="space-y-4 rounded-2xl border border-gray-middle p-5 sm:p-7"><p className="eyebrow">مسابقهٔ جاری</p><h2 className="text-xl font-bold">{contest.title}</h2>{contest.description && <p className="text-sm leading-8 text-foreground-1">{contest.description}</p>}<dl className="grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-foreground-2">کتاب این دوره</dt><dd className="mt-2"><Link href={`/library/${contest.bookId}`} className="text-primary">{contest.book.title}</Link></dd></div><div><dt className="text-foreground-2">پایان مهلت</dt><dd className="mt-2">{contest.endsAt.toLocaleDateString("fa-IR", {timeZone:"Asia/Tehran"})}</dd></div></dl><p className="text-sm leading-7">برای شرکت باید کتاب این دوره را خریداری کرده باشید. یکی از دو روش ارسال صوت یا پاسخ به {contest.questions.length.toLocaleString("fa-IR")} سؤال را انتخاب کنید. پس از ثبت نهایی، تغییر روش ممکن نیست.</p><p className="text-sm">حداقل پاسخ صحیح برای قرعه‌کشی: {contest.minScore.toLocaleString("fa-IR")}</p>{contest.prizes.length > 0 && <div><h3 className="mb-2 font-bold">جوایز این دوره</h3><ul className="space-y-2 text-sm">{contest.prizes.map((p,i)=><li key={i}>{p.title} · {p.quantity.toLocaleString("fa-IR")} جایزه</li>)}</ul></div>}</section>
        {!user ? <EmptyState title="برای ثبت شرکت وارد شوید" description="پس از ورود به همین مسابقه برمی‌گردید. خرید کتاب مربوط به این دوره هم برای شرکت لازم است." href={loginHref("/contest")} action="ورود و ادامهٔ مسابقه" /> : !owned ? <EmptyState title="اول کتاب این دوره را تهیه کنید" description="پس از خرید، دو روش شرکت در مسابقه در همین صفحه در دسترس خواهند بود." href={`/library/${contest.bookId}`} action="مشاهده و خرید کتاب دوره" /> : (
        <ContestTabs
            contestId={contest.id}
            questions={contest.questions}
            entryMode={entryMode}
            voiceStatus={voiceStatus}
        />
    )}</div>
}
