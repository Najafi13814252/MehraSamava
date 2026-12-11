import Link from "next/link"
import { getAttention } from "@/data/dashboard"
import Badge from "../badge"

const fa = (n: number) => n.toLocaleString("fa-IR")

export default async function Attention() {
    const a = await getAttention()

    const items = [
        a.unknownPayments > 0 && {
            href: "/dashboard/users",
            text: "پرداخت با وضعیت نامشخص (نیازمند استعلام از درگاه)",
            count: a.unknownPayments,
        },
        a.pendingVoices > 0 && {
            href: "/dashboard/contests",
            text: "فایل صوتی منتظر بررسی",
            count: a.pendingVoices,
        },
        ...a.undrawn.map((c) => ({
            href: `/dashboard/contests/${c.id}/draw`,
            text: `مسابقه‌ی «${c.title}» پایان یافته و قرعه‌کشی‌اش کامل نشده`,
            count: 0,
        })),
    ].filter(Boolean) as { href: string; text: string; count: number }[]

    return (
        <section className="bg-white border border-gray-middle rounded-lg p-4">
            <h2 className="font-bold text-sm mb-3">نیازمند اقدام</h2>

            {items.length === 0 ? (
                <p className="text-sm text-foreground-2">موردی نیاز به اقدام نیست.</p>
            ) : (
                <ul className="divide-y divide-gray-low">
                    {items.map((item) => (
                        <li key={item.href + item.text}>
                            <Link
                                href={item.href}
                                className="flex items-center justify-between py-2.5 text-sm hover:text-primary duration-150"
                            >
                                <span>{item.text}</span>
                                {item.count > 0 && <Badge tone="warning">{fa(item.count)}</Badge>}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}