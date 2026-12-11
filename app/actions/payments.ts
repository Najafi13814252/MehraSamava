"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth/admin"
import { verifyMehraPayment } from "@/lib/payment/mehra"

export async function reverifyPayment(paymentId: string) {
    await requireAdmin()

    const payment = await prisma.payment.findUnique({ where: { id: paymentId } })
    if (!payment) return { ok: false as const, message: "پرداخت یافت نشد." }
    if (payment.status === "PAID") return { ok: true as const, message: "این پرداخت قبلاً تأیید شده است." }

    if (!payment.authority || payment.refId == null) {
        return { ok: false as const, message: "Authority یا RefId ثبت نشده؛ استعلام ممکن نیست. وضعیت را در پنل درگاه بررسی کنید." }
    }

    const v = await verifyMehraPayment({
        authority: payment.authority,
        refId: Number(payment.refId),
    })

    const amountMismatch = v.amount != null && v.amount !== payment.amount
    const refMismatch = v.refId != null && v.refId !== Number(payment.refId)

    if (!v.success || amountMismatch || refMismatch) {
        await prisma.payment.update({
            where: { id: payment.id },
            data: {
                status: "UNKNOWN",
                gatewayMessage: JSON.stringify(v.raw).slice(0, 2000),
            },
        })
        revalidatePath("/admin-panel/payments")
        return { ok: false as const, message: v.message ?? "درگاه پرداخت را تأیید نکرد." }
    }

    // updateMany با شرط وضعیت، جلوی دوبار پردازش هم‌زمان را می‌گیرد
    await prisma.$transaction(async (tx) => {
        const updated = await tx.payment.updateMany({
            where: { id: payment.id, status: { not: "PAID" } },
            data: {
                status: "PAID",
                cardPan: v.cardPan ?? payment.cardPan,
                gatewayCode: 100,
                gatewayMessage: "Verified (admin)",
                paidAt: new Date(),
            },
        })
        if (updated.count === 0) return

        await tx.order.update({
            where: { id: payment.orderId },
            data: { status: "PAID", paidAt: new Date() },
        })
    })

    revalidatePath("/admin-panel/payments")
    revalidatePath("/admin-panel")
    return { ok: true as const, message: "پرداخت تأیید شد." }
}