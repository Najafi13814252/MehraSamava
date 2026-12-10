"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

interface PaymentButtonProps {
    items: {
        bookId: string;
        quantity: number;
    }[];
}

export function PaymentButton({
    items,
}: PaymentButtonProps) {
    const [loading, setLoading] = useState(false);

    async function handlePayment() {
        try {
            setLoading(true);

            const response = await fetch("/api/payment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ items }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "خطا در ایجاد پرداخت"
                );
            }

            if (!result.paymentUrl) {
                throw new Error("لینک پرداخت دریافت نشد");
            }

            // انتقال کاربر به درگاه
            window.location.assign(result.paymentUrl);

        } catch (error) {
            console.error(error);

            alert(
                error instanceof Error
                    ? error.message
                    : "خطا در پرداخت"
            );

            setLoading(false);
        }
    }

    return (
        <Button
            size="lg"
            onClick={handlePayment}
            disabled={loading || items.length === 0}
        >
            {loading ? "در حال انتقال..." : "خرید"}
        </Button>
    );
}
