import { privateMetadata } from "@/lib/seo"

export const metadata = privateMetadata("نتیجه پرداخت", "بررسی نتیجه پرداخت و وضعیت خرید کتاب صوتی در خط صوتی.")

import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import PageLoading from "@/components/feedback/page-loading";
import { buttonVariants } from "@/components/ui/button";

async function ResultContent({
    searchParams,
}: {
    searchParams: Promise<{ status?: string; orderId?: string }>;
}) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    const { orderId } = await searchParams;

    if (!orderId) {
        return <Message title="اطلاعات سفارش یافت نشد." description="برای بررسی نتیجه، تاریخچه پرداخت‌های حسابتان را باز کنید." href="/profile/payments" linkText="تاریخچه پرداخت‌ها" />;
    }

    const order = await prisma.order.findFirst({
        where: { id: orderId, userId: user.id },
        include: {
            items: { select: { bookId: true } },
            payments: { orderBy: { createdAt: "desc" }, take: 1 },
        },
    });

    if (!order) {
        return <Message title="سفارش یافت نشد." description="این سفارش در حساب شما موجود نیست. سوابق پرداخت را بررسی کنید." href="/profile/payments" linkText="دیدن سوابق پرداخت" />;
    }

    const retryHref = "/cart";

    if (order.status === "PAID") {
        return (
            <Message
                title="پرداخت با موفقیت انجام شد"
                tone="success"
                description={`مبلغ: ${order.amount.toLocaleString("fa-IR")} تومان`}
                href={order.items[0] ? `/library/${order.items[0].bookId}/listen` : "/profile/my-library"}
                linkText="شروع شنیدن"
            />
        );
    }

    if (order.status === "CANCELLED") {
        return (
            <Message
                title="پرداخت لغو شد"
                href={retryHref}
                linkText="بازگشت به سبد خرید"
                description="خرید تکمیل نشد؛ کتاب‌ها را در سبد بررسی کنید و در صورت تمایل دوباره پرداخت کنید."
            />
        );
    }

    const paymentStatus = order.payments[0]?.status;

    if (paymentStatus === "FAILED") {
        return (
            <Message
                title="پرداخت ناموفق بود"
                href={retryHref}
                linkText="بررسی سبد و تلاش مجدد"
                description="پرداخت تأیید نشده است. پیش از تلاش مجدد، وضعیت کسر وجه را بررسی کنید."
            />
        );
    }

    return (
        <Message
            title="پرداخت در حال بررسی است"
            description="وضعیت تراکنش هنوز مشخص نشده است. اگر مبلغ از حساب شما کسر شده، تا روشن‌شدن نتیجه دوباره پرداخت نکنید. وضعیت را در تاریخچه پرداخت‌ها پیگیری کنید."
            href="/profile/payments"
            linkText="پیگیری در تاریخچه پرداخت‌ها"
        />
    );
}

function Message({
    title,
    description,
    href,
    linkText,
    tone,
}: {
    title: string;
    description?: string;
    href?: string;
    linkText?: string;
    tone?: "success";
}) {
    return (
        <div className="mx-auto flex max-w-xl flex-col items-center gap-5 rounded-3xl border border-gray-middle bg-white p-8 text-center">
            <h1 className={`text-xl font-bold ${tone === "success" ? "text-green-600" : ""}`}>
                {title}
            </h1>

            {description && <p className="text-sm text-foreground-2">{description}</p>}

            {href && linkText && (
                <Link href={href} className={buttonVariants({size:"lg"})}>
                    {linkText}
                </Link>
            )}
        </div>
    );
}

export default function PaymentResultPage({
    searchParams,
}: {
    searchParams: Promise<{ status?: string; orderId?: string }>;
}) {
    return (
        <Suspense fallback={<PageLoading label="در حال بررسی وضعیت سفارش…" />}>
            <ResultContent searchParams={searchParams} />
        </Suspense>
    );
}
