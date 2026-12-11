import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { hasPurchasedBook } from "@/data/order";
import { createPaymentSchema } from "@/schemas/payment";
import { getFinalPrice, tomanToRial } from "@/lib/payment/pricing";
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

        const { bookId } = validation.data;

        const book = await prisma.book.findUnique({ where: { id: bookId } });

        if (!book) {
            return NextResponse.json(
                { message: "کتاب پیدا نشد." },
                { status: 404 }
            );
        }

        if (await hasPurchasedBook(user.id, book.id)) {
            return NextResponse.json(
                { message: "این کتاب را قبلاً خریده‌اید." },
                { status: 409 }
            );
        }

        // قیمت فقط از دیتابیس محاسبه می‌شود (تومان)، به درگاه به ریال می‌رود
        const unitPrice = getFinalPrice(book);
        const amountRial = tomanToRial(unitPrice);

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

        const order = await prisma.order.create({
            data: {
                userId: user.id,
                amount: unitPrice,
                items: {
                    create: {
                        bookId: book.id,
                        title: book.title,
                        unitPrice,
                        quantity: 1,
                    },
                },
                payments: {
                    create: {
                        amount: amountRial,
                        description: `خرید کتاب ${book.title}`,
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
                description: `خرید کتاب ${book.title}`,
                orderId: order.id,
                callbackUrl: `${appUrl}/api/payments/callback`,
                mobile: user.mobile,
            });
        } catch (error) {
            // بدون Authority امکان پرداخت وجود ندارد، پس سفارش را ببند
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