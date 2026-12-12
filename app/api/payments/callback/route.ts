import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getMerchantId, verifyMehraPayment } from "@/lib/payment/mehra";
import { handleSepCallback } from "@/lib/payment/sep-callback";

interface CallbackInfo {
    authority: string;
    merchantId: string;
    orderId?: string;
    refId: number; // در انصراف 0 است
    status?: string; // "108" = انصراف | "0" یا خالی = موفق
}

function resultRedirect(status: string, orderId?: string) {
    const base = process.env.APP_URL ?? "http://localhost:3000";
    const url = new URL("/payment/result", base);

    url.searchParams.set("status", status);
    if (orderId) url.searchParams.set("orderId", orderId);

    return NextResponse.redirect(url, 303);
}

function pick(params: URLSearchParams, name: string) {
    for (const [key, value] of params) {
        if (key.toLowerCase() === name.toLowerCase()) return value;
    }
    return null;
}

function toRefId(value: unknown) {
    const n = Number(value ?? 0);
    return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

// حالت CallBackPostFlag = false
function parseGet(request: NextRequest): CallbackInfo | null {
    const p = request.nextUrl.searchParams;

    const authority = pick(p, "Authority");
    const merchantId = pick(p, "MerchantId");

    if (!authority || !merchantId) return null;

    return {
        authority,
        merchantId,
        orderId: pick(p, "OrderId") ?? undefined,
        refId: toRefId(pick(p, "RefId")),
        status: pick(p, "Status") ?? undefined,
    };
}

// حالت CallBackPostFlag = true
async function parsePost(request: NextRequest): Promise<CallbackInfo | null> {
    const form = await request.formData();
    const payload = form.get("payload");

    if (typeof payload !== "string") return null;

    let parsed: {
        ReturnMessage?: { Status?: string };
        Data?: {
            Authority?: string;
            MerchantId?: string;
            OrderId?: string;
            RefId?: number | string;
            Status?: string;
        };
    };

    try {
        parsed = JSON.parse(payload);
    } catch {
        return null;
    }

    const data = parsed.Data;

    if (!data?.Authority || !data.MerchantId) return null;

    return {
        authority: data.Authority,
        merchantId: data.MerchantId,
        orderId: data.OrderId,
        refId: toRefId(data.RefId),
        status: parsed.ReturnMessage?.Status ?? data.Status,
    };
}

async function markUnknown(paymentId: string, message: string) {
    await prisma.payment.updateMany({
        where: { id: paymentId, status: { in: ["PENDING", "UNKNOWN"] } },
        data: { status: "UNKNOWN", gatewayMessage: message.slice(0, 2000) },
    });
}

async function handleCallback(callback: CallbackInfo | null) {
    if (!callback) return resultRedirect("failed");

    const { authority, merchantId, orderId, refId, status } = callback;

    if (merchantId.toLowerCase() !== getMerchantId().toLowerCase()) {
        return resultRedirect("failed");
    }

    const payment = await prisma.payment.findUnique({ where: { authority } });

    if (!payment) return resultRedirect("failed");

    if (orderId && orderId !== payment.orderId) {
        return resultRedirect("failed");
    }

    // callback تکراری (رفرش صفحه)
    if (payment.status === "PAID") {
        return resultRedirect("success", payment.orderId);
    }

    // انصراف کاربر / اتمام زمان ۱۰ دقیقه‌ای
    if (status === "108") {
        await prisma.$transaction(async (tx) => {
            const updated = await tx.payment.updateMany({
                where: { id: payment.id, status: "PENDING" },
                data: {
                    status: "FAILED",
                    gatewayCode: 108,
                    gatewayMessage: "Cancelled by user",
                },
            });

            if (updated.count === 1) {
                await tx.order.updateMany({
                    where: { id: payment.orderId, status: "PENDING" },
                    data: { status: "CANCELLED" },
                });
            }
        });

        return resultRedirect("cancelled", payment.orderId);
    }

    if (payment.status === "FAILED") {
        return resultRedirect("failed", payment.orderId);
    }

    // وضعیت ناشناخته از طرف درگاه
    if ((status && status !== "0") || refId <= 0) {
        console.error("Unexpected Mehra callback:", callback);
        return resultRedirect("pending", payment.orderId);
    }

    // RefId را قبل از Verify ذخیره می‌کنیم تا اگر Verify نامعلوم ماند، قابل پیگیری باشد
    if (payment.refId !== null && payment.refId !== BigInt(refId)) {
        return resultRedirect("failed", payment.orderId);
    }

    try {
        await prisma.payment.update({
            where: { id: payment.id },
            data: { refId: BigInt(refId) },
        });
    } catch {
        // RefId تکراری (متعلق به پرداخت دیگر)
        return resultRedirect("failed", payment.orderId);
    }

    let verification;

    try {
        verification = await verifyMehraPayment({ authority, refId });
    } catch (error) {
        console.error("Mehra verify error:", error);
        await markUnknown(payment.id, "Verify request failed");
        return resultRedirect("pending", payment.orderId);
    }

    if (!verification.success) {
        await markUnknown(
            payment.id,
            JSON.stringify(verification.raw ?? verification.message ?? "")
        );
        return resultRedirect("pending", payment.orderId);
    }

    // ثبت نهایی (اتمیک؛ در برابر callback همزمان امن است)
    await prisma.$transaction(async (tx) => {
        const paidAt = new Date();

        const updated = await tx.payment.updateMany({
            where: { id: payment.id, status: { in: ["PENDING", "UNKNOWN"] } },
            data: {
                status: "PAID",
                gatewayCode: 100,
                gatewayMessage: "Verified",
                paidAt,
            },
        });

        if (updated.count === 1) {
            await tx.order.update({
                where: { id: payment.orderId },
                data: { status: "PAID", paidAt },
            });
        }
    });

    return resultRedirect("success", payment.orderId);
}

async function handleSepGet(request: NextRequest) {
    const p = request.nextUrl.searchParams;

    const result = await handleSepCallback({
        Token: p.get("Token") ?? "",
        ResNum: p.get("ResNum") ?? "",
        RefNum: p.get("RefNum") ?? "",
        TraceNo: p.get("TraceNo") ?? undefined,
        State: p.get("State") ?? undefined,
        Status: p.get("Status") ?? undefined,
        TerminalId: p.get("TerminalId") ?? undefined,
        MID: p.get("MID") ?? undefined,
    });

    return resultRedirect(
        result.status,
        "orderId" in result ? result.orderId : undefined
    );
}

async function handleSepPost(request: NextRequest) {
    const form = await request.formData();

    const result = await handleSepCallback({
        Token: String(form.get("Token") ?? ""),
        ResNum: String(form.get("ResNum") ?? ""),
        RefNum: String(form.get("RefNum") ?? ""),
        TraceNo: String(form.get("TraceNo") ?? ""),
        State: String(form.get("State") ?? ""),
        Status: String(form.get("Status") ?? ""),
        TerminalId: String(form.get("TerminalId") ?? ""),
        MID: String(form.get("MID") ?? ""),
    });

    return resultRedirect(
        result.status,
        "orderId" in result ? result.orderId : undefined
    );
}

export async function GET(request: NextRequest) {
    try {
        if (request.nextUrl.searchParams.has("Token")) {
            return await handleSepGet(request);
        }

        return await handleCallback(parseGet(request));
    } catch (error) {
        console.error("Payment GET callback:", error);
        return resultRedirect("pending");
    }
}

export async function POST(request: NextRequest) {
    try {
        const contentType =
            request.headers.get("content-type") ?? "";

        if (
            contentType.includes("application/x-www-form-urlencoded") ||
            contentType.includes("multipart/form-data")
        ) {
            const form = await request.clone().formData();

            if (form.has("Token")) {
                return await handleSepPost(request);
            }
        }

        return await handleCallback(await parsePost(request));
    } catch (error) {
        console.error("Payment POST callback:", error);
        return resultRedirect("pending");
    }
}



