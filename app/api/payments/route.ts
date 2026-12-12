import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { getCartItems } from "@/data/cart";
import { createPaymentSchema } from "@/schemas/payment";
import { tomanToRial } from "@/lib/payment/pricing";
import { createMehraPayment, getMehraPaymentUrl } from "@/lib/payment/mehra";

export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { message: "ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        const validation = createPaymentSchema.safeParse(
            await request.json().catch(() => null)
        );

        if (!validation.success) {
            return NextResponse.json(
                { message: "اطلاعات ارسال‌شده معتبر نیست." },
                { status: 400 }
            );
        }

        // سبد خرید و قیمت‌ها فقط از دیتابیس خوانده می‌شوند (تومان).
        // کتاب‌های قبلاً خریداری‌شده در getCartItems حذف شده‌اند.
        const { items, total } = await getCartItems(user.id);

        if (items.length === 0) {
            return NextResponse.json(
                { message: "سبد خرید شما خالی است." },
                { status: 400 }
            );
        }

        const amountRial = tomanToRial(total);

        if (amountRial < 1000 || amountRial > 2147483647) {
            return NextResponse.json(
                { message: "مبلغ سفارش معتبر نیست." },
                { status: 400 }
            );
        }

        const appUrl = process.env.APP_URL?.replace(/\/$/, "");

        if (!appUrl) {
            throw new Error("APP_URL is not configured");
        }

        const description =
            items.length === 1
                ? `خرید کتاب ${items[0].title}`
                : `خرید ${items.length} کتاب صوتی`;

        const order = await prisma.order.create({
            data: {
                userId: user.id,
                amount: total,
                items: {
                    create: items.map((item) => ({
                        bookId: item.bookId,
                        title: item.title,
                        unitPrice: item.unitPrice, // قیمت لحظه‌ی خرید
                        quantity: 1,
                    })),
                },
                payments: {
                    create: {
                        amount: amountRial,
                        description,
                    },
                },
            },
            include: { payments: true },
        });

        const payment = order.payments[0];

        let gateway;

        try {
            gateway = await createMehraPayment({
                amount: amountRial,
                description,
                orderId: order.id,
                callbackUrl: `${appUrl}/api/payments/callback`,
                mobile: user.mobile,
            });
        } catch (error) {
            // بدون Authority امکان پرداخت وجود ندارد، پس سفارش را ببند.
            // سبد خرید دست‌نخورده می‌ماند تا کاربر دوباره تلاش کند.
            console.error("Mehra request error:", error);

            await prisma.$transaction([
                prisma.payment.update({
                    where: { id: payment.id },
                    data: {
                        status: "FAILED",
                        gatewayMessage:
                            error instanceof Error
                                ? error.message.slice(0, 2000)
                                : "Gateway request failed",
                    },
                }),
                prisma.order.update({
                    where: { id: order.id },
                    data: { status: "CANCELLED" },
                }),
            ]);

            return NextResponse.json(
                { message: "اتصال به درگاه پرداخت ناموفق بود. دوباره تلاش کنید." },
                { status: 502 }
            );
        }

        await prisma.payment.update({
            where: { id: payment.id },
            data: { authority: gateway.authority },
        });

        return NextResponse.json({
            success: true,
            paymentUrl: getMehraPaymentUrl(gateway.authority),
        });
    } catch (error) {
        console.error("Payment creation error:", error);

        return NextResponse.json(
            { message: "خطا در ایجاد درخواست پرداخت." },
            { status: 500 }
        );
    }
}