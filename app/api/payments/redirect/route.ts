
import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getSepGatewayUrl } from "@/lib/payment/sep";

function escapeHtml(value: string) {
    return value.replace(/[&<>"']/g, (char) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[char];
    });
}

export async function GET(request: NextRequest) {
    const user = await getCurrentUser();
    if (!user) return new NextResponse(null, { status: 401 });
    const paymentId = request.nextUrl.searchParams.get("paymentId");

    if (!paymentId) {
        return new NextResponse("Invalid payment", { status: 400 });
    }

    const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        select: {
            id: true,
            order: { select: { userId: true } },
            authority: true,
            provider: true,
            status: true,
        },
    });

    if (
        !payment ||
        payment.order.userId !== user.id ||
        payment.provider !== "ONLINE" ||
        payment.status !== "PENDING" ||
        !payment.authority
    ) {
        return new NextResponse("Payment not available", {
            status: 404,
        });
    }

    const token = escapeHtml(payment.authority);
    const gatewayUrl = escapeHtml(getSepGatewayUrl());

    const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>انتقال به درگاه پرداخت</title>
</head>
<body>
<p>در حال انتقال به درگاه بانکی سپ...</p>

<form id="sepForm"
      method="POST"
      action="${gatewayUrl}">

    <input type="hidden" name="Token" value="${token}">
    <input type="hidden" name="GetMethod" value="">

    <noscript>
        <button type="submit">ورود به درگاه پرداخت</button>
    </noscript>
</form>

<script>
document.getElementById("sepForm").submit();
</script>
</body>
</html>`;

    return new NextResponse(html, {
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
        },
    });
}
