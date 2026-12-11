import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getMerchantId, isMockMode } from "@/lib/payment/mehra";

export async function GET(request: NextRequest) {
    if (!isMockMode()) {
        return new NextResponse("Not found", { status: 404 });
    }

    const authority = request.nextUrl.searchParams.get("authority");
    const action = request.nextUrl.searchParams.get("action");

    const payment = authority
        ? await prisma.payment.findUnique({ where: { authority } })
        : null;

    if (!authority || !payment) {
        return new NextResponse("Payment not found", { status: 404 });
    }

    if (!action) {
        const base = `/api/payments/mock?authority=${encodeURIComponent(authority)}`;

        return new NextResponse(
            `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<body style="font-family:sans-serif;max-width:420px;margin:48px auto;padding:0 16px;text-align:center">
<h2>درگاه آزمایشی مهرا</h2>
<p>مبلغ: ${payment.amount.toLocaleString("fa-IR")} ریال</p>
<p><a href="${base}&action=pay">پرداخت موفق</a></p>
<p><a href="${base}&action=cancel">انصراف</a></p>
</body></html>`,
            { headers: { "Content-Type": "text/html; charset=utf-8" } }
        );
    }

    const callback = new URL(
        "/api/payments/callback",
        process.env.APP_URL ?? request.url
    );

    callback.searchParams.set("MerchantId", getMerchantId());
    callback.searchParams.set("Authority", authority);
    callback.searchParams.set("OrderId", payment.orderId);

    if (action === "cancel") {
        callback.searchParams.set("RefId", "0");
        callback.searchParams.set("Status", "108");
        callback.searchParams.set("Message", "انصراف از خرید");
    } else {
        callback.searchParams.set("RefId", String(Date.now()));
    }

    return NextResponse.redirect(callback, 303);
}