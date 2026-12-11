import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";

async function ResultContent({
    searchParams,
}: {
    searchParams: Promise<{ status?: string; orderId?: string }>;
}) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");

    const { orderId } = await searchParams;

    if (!orderId) {
        return <Message title="اطلاعات سفارش یافت نشد." />;
    }

    const order = await prisma.order.findFirst({
        where: { id: orderId, userId: user.id },
        include: {
            items: { select: { bookId: true } },
            payments: { orderBy: { createdAt: "desc" }, take: 1 },
        },
    });

    if (!order) {
        return <Message title="سفارش یافت نشد." />;
    }

    const retryHref = `/checkout/${order.items[0]?.bookId ?? ""}`;

    if (order.status === "PAID") {
        return (
            <Message
                title="پرداخت با موفقیت انجام شد"
                tone="success"
                description={`مبلغ: ${order.amount.toLocaleString("fa-IR")} تومان`}
                href="/library"
                linkText="مشاهده کتابخانه"
            />
        );
    }

    if (order.status === "CANCELLED") {
        return (
            <Message
                title="پرداخت لغو شد"
                href={retryHref}
                linkText="تلاش مجدد"
            />
        );
    }

    const paymentStatus = order.payments[0]?.status;

    if (paymentStatus === "FAILED") {
        return (
            <Message
                title="پرداخت ناموفق بود"
                href={retryHref}
                linkText="تلاش مجدد"
            />
        );
    }

    return (
        <Message
            title="پرداخت در حال بررسی است"
            description="وضعیت تراکنش هنوز مشخص نشده است. اگر مبلغ از حساب شما کسر شده، تا چند دقیقه دیگر کتاب به کتابخانه اضافه می‌شود."
            href="/library"
            linkText="بازگشت به کتابخانه"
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
        <div className="space-y-4 p-6 text-center">
            <h1 className={`text-xl font-bold ${tone === "success" ? "text-green-600" : ""}`}>
                {title}
            </h1>

            {description && <p className="text-sm text-foreground-2">{description}</p>}

            {href && linkText && (
                <Link href={href} className="inline-block text-primary">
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
        <Suspense fallback={<p className="p-6 text-center">در حال بارگذاری...</p>}>
            <ResultContent searchParams={searchParams} />
        </Suspense>
    );
}