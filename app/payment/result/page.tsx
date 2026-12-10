
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";

import { redirect } from "next/navigation";


interface Props {
    searchParams: Promise<{
        status?: string;
        orderId?: string;
    }>;
}

export default async function PaymentResultPage({
    searchParams,
}: Props) {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    const { status, orderId } = await searchParams;

    if (!orderId) {
        return <div>اطلاعات سفارش یافت نشد.</div>;
    }

    const order = await prisma.order.findFirst({
        where: {
            id: orderId,
            userId: user.id,
        },
        include: {
            payments: true,
        },
    });

    if (!order) {
        return <div>سفارش یافت نشد.</div>;
    }

    // موفقیت فقط بر اساس دیتابیس
    if (order.status === "PAID") {
        return (
            <div className="text-center space-y-4">
                <h1 className="text-2xl font-bold text-green-600">
                    پرداخت با موفقیت انجام شد
                </h1>

                <p>
                    شماره سفارش: {order.id}
                </p>

                <p>
                    مبلغ پرداخت:
                    {" "}
                    {order.amount.toLocaleString("fa-IR")}
                    {" "}
                    ریال
                </p>

                <Link href="/library">
                    مشاهده کتابخانه
                </Link>
            </div>
        );
    }

    if (
        order.status === "CANCELLED" ||
        status === "cancelled"
    ) {
        return (
            <div className="text-center space-y-4">
                <h1 className="text-xl font-bold">
                    پرداخت لغو شد
                </h1>

                <Link href="/cart">
                    بازگشت به سبد خرید
                </Link>
            </div>
        );
    }

    if (status === "pending") {
        return (
            <div className="text-center space-y-4">
                <h1 className="text-xl font-bold">
                    پرداخت در حال بررسی است
                </h1>

                <p>
                    وضعیت تراکنش هنوز مشخص نشده است.
                </p>

                <Link href="/library">
                    بازگشت به کتابخانه
                </Link>
            </div>
        );
    }

    return (
        <div className="text-center space-y-4">
            <h1 className="text-xl font-bold">
                پرداخت ناموفق بود
            </h1>

            <Link href="/cart">
                تلاش مجدد
            </Link>
        </div>
    );
}
