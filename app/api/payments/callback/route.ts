import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import {
    verifyMehraPayment,
    MERCHANT_ID,
} from "@/lib/payment/mehra";

interface CallbackPayload {
    ReturnMessage?: {
        Status?: string;
        Message?: string;
    };

    Data?: {
        MerchantId?: string;
        Authority?: string;
        RefId?: number | string;
        OrderId?: string;
        Status?: string;
        ErrorMessage?: string;
    };
}

interface CallbackInfo {
    authority: string;
    refId: number;
    merchantId: string;
    orderId?: string;
    status?: string;
}

function resultRedirect(
    request: NextRequest,
    status: string,
    orderId?: string
) {
    const url = new URL("/payment/result", request.url);

    url.searchParams.set("status", status);

    if (orderId) {
        url.searchParams.set("orderId", orderId);
    }

    return NextResponse.redirect(url, 303);
}

// دریافت اطلاعات Callback در حالت GET
function getCallbackFromQuery(
    request: NextRequest
): CallbackInfo | null {
    const params = request.nextUrl.searchParams;

    const authority = params.get("Authority");
    const refId = Number(params.get("RefId"));
    const merchantId = params.get("MerchantId");

    if (
        !authority ||
        !merchantId ||
        !Number.isSafeInteger(refId) ||
        refId <= 0
    ) {
        return null;
    }

    return {
        authority,
        refId,
        merchantId,
        orderId: params.get("OrderId") ?? undefined,
        status: params.get("Status") ?? undefined,
    };
}

// دریافت اطلاعات Callback در حالت POST
async function getCallbackFromPost(
    request: NextRequest
): Promise<CallbackInfo | null> {
    const formData = await request.formData();

    const payload = formData.get("payload");

    if (typeof payload !== "string") {
        return null;
    }

    let callback: CallbackPayload;

    try {
        callback = JSON.parse(payload);
    } catch {
        return null;
    }

    const data = callback.Data;

    if (!data) {
        return null;
    }

    const authority = data.Authority;
    const merchantId = data.MerchantId;

    const refId = Number(data.RefId);

    if (
        !authority ||
        !merchantId ||
        !Number.isSafeInteger(refId) ||
        refId <= 0
    ) {
        return null;
    }

    return {
        authority,
        refId,
        merchantId,
        orderId: data.OrderId,
        status:
            callback.ReturnMessage?.Status ??
            data.Status,
    };
}

async function handleCallback(
    request: NextRequest,
    callback: CallbackInfo | null
) {
    if (!callback) {
        return resultRedirect(request, "failed");
    }

    const {
        authority,
        refId,
        merchantId,
        orderId,
        status,
    } = callback;

    // 1. بررسی MerchantId
    if (merchantId !== MERCHANT_ID) {
        return resultRedirect(request, "failed");
    }

    // 2. پیدا کردن پرداخت
    const payment = await prisma.payment.findUnique({
        where: {
            authority,
        },
        include: {
            order: true,
        },
    });

    if (!payment) {
        return resultRedirect(request, "failed");
    }

    // 3. بررسی ارتباط سفارش و Callback
    if (
        orderId &&
        payment.order.id !== orderId
    ) {
        return resultRedirect(request, "failed");
    }

    // 4. جلوگیری از پردازش مجدد Callback
    if (payment.status === "PAID") {
        return resultRedirect(
            request,
            "success",
            payment.orderId
        );
    }

    // 5. بررسی انصراف کاربر
    if (status === "108") {
        await prisma.$transaction([
            prisma.payment.update({
                where: { id: payment.id },
                data: {
                    status: "FAILED",
                    gatewayCode: 108,
                    gatewayMessage: "Payment cancelled",
                },
            }),

            prisma.order.update({
                where: { id: payment.orderId },
                data: {
                    status: "CANCELLED",
                },
            }),
        ]);

        return resultRedirect(
            request,
            "cancelled",
            payment.orderId
        );
    }

    // 6. بررسی مبلغ و وضعیت تراکنش
    if (payment.status === "FAILED") {
        return resultRedirect(
            request,
            "failed",
            payment.orderId
        );
    }

    if (
        payment.status === "UNKNOWN" ||
        payment.status === "PENDING"
    ) {
        // 7. درخواست Verify از درگاه
        const verification = await verifyMehraPayment({
            authority,
            refId,
        });

        // 8. بررسی پاسخ درگاه
        if (
            !verification.success ||
            verification.amount == null ||
            verification.refId == null ||
            !Number.isSafeInteger(verification.amount) ||
            verification.refId !== refId ||
            verification.amount !== payment.amount
        ) {
            await prisma.payment.update({
                where: { id: payment.id },
                data: {
                    status: "UNKNOWN",
                    gatewayMessage: JSON.stringify(
                        verification.raw
                    ).slice(0, 2000),
                },
            });

            return resultRedirect(
                request,
                "pending",
                payment.orderId
            );
        }

        // 9. ثبت نهایی پرداخت
        await prisma.$transaction(async (tx) => {
            const currentPayment =
                await tx.payment.findUnique({
                    where: { id: payment.id },
                });

            if (currentPayment?.status === "PAID") {
                return;
            }

            await tx.payment.update({
                where: { id: payment.id },
                data: {
                    status: "PAID",
                    refId: BigInt(refId),
                    cardPan: verification.cardPan,
                    gatewayCode: 100,
                    gatewayMessage: "Verified",
                    paidAt: new Date(),
                },
            });

            await tx.order.update({
                where: { id: payment.orderId },
                data: {
                    status: "PAID",
                    paidAt: new Date(),
                },
            });
        });
    }

    return resultRedirect(
        request,
        "success",
        payment.orderId
    );
}

// Callback GET
export async function GET(request: NextRequest) {
    try {
        const callback = getCallbackFromQuery(request);

        return await handleCallback(request, callback);
    } catch (error) {
        console.error("Mehra GET callback:", error);

        return resultRedirect(request, "pending");
    }
}

// Callback POST
export async function POST(request: NextRequest) {
    try {
        const callback = await getCallbackFromPost(request);

        return await handleCallback(request, callback);
    } catch (error) {
        console.error("Mehra POST callback:", error);

        return resultRedirect(request, "pending");
    }
}
