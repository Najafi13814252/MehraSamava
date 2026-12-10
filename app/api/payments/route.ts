import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";

import {
    createMehraPayment,
    getMehraPaymentUrl,
} from "@/lib/payment/mehra";

interface RequestBody {
    items: {
        bookId: string;
        quantity: number;
    }[];
}

export async function POST(request: NextRequest) {
    try {
        // 1. بررسی کاربر
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { message: "ابتدا وارد حساب کاربری شوید." },
                { status: 401 }
            );
        }

        // 2. دریافت اطلاعات سفارش
        const body = await request.json() as RequestBody;

        if (
            !Array.isArray(body.items) ||
            body.items.length === 0 ||
            body.items.length > 100
        ) {
            return NextResponse.json(
                { message: "اقلام سفارش نامعتبر هستند." },
                { status: 400 }
            );
        }

        // 3. اعتبارسنجی تعداد و شناسه کتاب‌ها
        const quantities = new Map<string, number>();

        for (const item of body.items) {
            if (
                typeof item.bookId !== "string" ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 200
            ) {
                return NextResponse.json(
                    { message: "اطلاعات کتاب نامعتبر است." },
                    { status: 400 }
                );
            }

            quantities.set(
                item.bookId,
                (quantities.get(item.bookId) ?? 0) + item.quantity
            );
        }

        // 4. دریافت اطلاعات کتاب‌ها از دیتابیس
        const books = await prisma.book.findMany({
            where: {
                id: {
                    in: [...quantities.keys()],
                },
            },
        });

        if (books.length !== quantities.size) {
            return NextResponse.json(
                { message: "برخی از کتاب‌ها پیدا نشدند." },
                { status: 404 }
            );
        }

        // 5. محاسبه قیمت واقعی در سمت سرور
        const orderItems = books.map((book) => {
            const quantity = quantities.get(book.id)!;

            const discount = Math.min(
                Math.max(book.discount, 0),
                100
            );

            const unitPrice = Math.round(
                book.price * (100 - discount) / 100
            );

            return {
                bookId: book.id,
                title: book.title,
                unitPrice,
                quantity,
            };
        });

        const amount = orderItems.reduce(
            (total, item) =>
                total + item.unitPrice * item.quantity,
            0
        );

        if (
            !Number.isSafeInteger(amount) ||
            amount < 1000 ||
            amount > 2147483647
        ) {
            return NextResponse.json(
                { message: "مبلغ سفارش معتبر نیست." },
                { status: 400 }
            );
        }

        // 6. ایجاد سفارش و پرداخت در دیتابیس
        const order = await prisma.order.create({
            data: {
                userId: user.id,
                amount,

                items: {
                    create: orderItems,
                },

                payments: {
                    create: {
                        amount,
                        description: "خرید کتاب",
                    },
                },
            },

            include: {
                payments: true,
            },
        });

        const payment = order.payments[0];

        if (!payment) {
            throw new Error("Payment creation failed");
        }

        // 7. ارسال درخواست پرداخت به مهرا
        const appUrl = process.env.APP_URL?.replace(/\/$/, "");

        if (!appUrl) {
            throw new Error("APP_URL is not configured");
        }

        let gateway;

        try {
            gateway = await createMehraPayment({
                amount,
                description: `خرید سفارش ${order.id}`,
                orderId: order.id,
                callbackUrl: `${appUrl}/api/payment/callback`,
            });
        } catch (error) {
            // نتیجه درخواست ممکن است مبهم باشد.
            // تا بررسی وضعیت درگاه، سفارش را لغو نمی‌کنیم.
            await prisma.payment.update({
                where: { id: payment.id },
                data: {
                    status: "UNKNOWN",
                    gatewayMessage:
                        error instanceof Error
                            ? error.message
                            : "Gateway request failed",
                },
            });

            return NextResponse.json(
                {
                    message: "وضعیت درخواست پرداخت مشخص نیست.",
                    orderId: order.id,
                },
                { status: 502 }
            );
        }

        // 8. ذخیره Authority
        await prisma.payment.update({
            where: {
                id: payment.id,
            },
            data: {
                authority: gateway.authority,
            },
        });

        // 9. ارسال لینک پرداخت به فرانت‌اند
        return NextResponse.json({
            success: true,
            paymentUrl: getMehraPaymentUrl(
                gateway.authority
            ),
        });

    } catch (error) {
        console.error("Payment creation error:", error);

        return NextResponse.json(
            { message: "خطا در ایجاد درخواست پرداخت." },
            { status: 500 }
        );
    }
}
