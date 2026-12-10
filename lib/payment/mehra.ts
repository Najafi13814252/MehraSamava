import "server-only";

const MEHRA_BASE_URL =
    process.env.MEHRA_IPG_BASE_URL ??
    "https://ipg.mehracard.ir";

const MERCHANT_ID =
    process.env.MEHRA_MERCHANT_ID;

if (!MERCHANT_ID) {
    throw new Error("MEHRA_MERCHANT_ID is not configured");
}

interface MehraPaymentResponse {
    data?: {
        code: number;
        message: string;
        authority: string;
        feeType: string;
        fee: number;
    };
    errors?: unknown;
}

interface MehraVerifyResponse {
    data?: {
        code?: number;
        message?: string;
        refId?: number;
        amount?: number;
        cardPan?: string;
    };
    errors?: unknown;
    code?: number;
    message?: string;
}

export async function createMehraPayment({
    amount,
    description,
    orderId,
    callbackUrl,
}: {
    amount: number;
    description: string;
    orderId: string;
    callbackUrl: string;
}) {
    if (
        !Number.isInteger(amount) ||
        amount < 1000 ||
        amount > 2147483647
    ) {
        throw new Error("Invalid payment amount");
    }

    const response = await fetch(
        `${MEHRA_BASE_URL}/api/payment/request`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                MerchantId: MERCHANT_ID,
                Amount: amount,
                Description: description,
                CallbackUrl: callbackUrl,
                OrderId: orderId,
            }),
            cache: "no-store",
        }
    );

    const result =
        await response.json() as MehraPaymentResponse;

    if (
        !response.ok ||
        result.data?.code !== 100 ||
        !result.data.authority
    ) {
        throw new Error(
            JSON.stringify(result.errors ?? result.data)
        );
    }

    return {
        authority: result.data.authority,
        fee: result.data.fee,
        feeType: result.data.feeType,
    };
}

export async function verifyMehraPayment({
    authority,
    refId,
}: {
    authority: string;
    refId: number;
}) {
    const response = await fetch(
        `${MEHRA_BASE_URL}/api/Verify/request`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                MerchantId: MERCHANT_ID,
                Authority: authority,
                RefId: refId,
            }),
            cache: "no-store",
        }
    );

    const result =
        await response.json() as MehraVerifyResponse;

    const data = result.data;

    const errors = result.errors;

    const success =
        response.ok &&
        (
            data?.code === 100 ||
            result.code === 0
        ) &&
        (
            errors == null ||
            (Array.isArray(errors) && errors.length === 0)
        );

    return {
        success,
        amount: data?.amount,
        refId: data?.refId,
        cardPan: data?.cardPan,
        message: data?.message ?? result.message,
        raw: result,
    };
}

export function getMehraPaymentUrl(authority: string) {
    return `${MEHRA_BASE_URL}/pay/StartPayment?authority=${encodeURIComponent(authority)}`;
}

export { MERCHANT_ID };
