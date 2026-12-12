
import "server-only";

const SEP_TOKEN_URL =
    "https://sep.shaparak.ir/onlinepg/onlinepg";

const SEP_PAYMENT_URL =
    "https://sep.shaparak.ir/OnlinePG/OnlinePG";

const SEP_VERIFY_URL =
    "https://sep.shaparak.ir/verifyTxnRandomSessionkey/ipg/VerifyTransaction";

function getTerminalId() {
    const terminalId = process.env.SEP_TERMINAL_ID;

    if (!terminalId) {
        throw new Error("SEP_TERMINAL_ID is not configured");
    }

    return terminalId;
}

function getAppUrl() {
    const url = process.env.APP_URL?.replace(/\/$/, "");

    if (!url) {
        throw new Error("APP_URL is not configured");
    }

    return url;
}

async function readJson<T>(response: Response): Promise<T> {
    return (await response.json()) as T;
}

interface SepTokenResponse {
    status: number;
    token?: string;
    errorCode?: string;
    errorDesc?: string;
}

interface SepVerifyResponse {
    Success?: boolean;
    ResultCode?: number;
    ResultDescription?: string;

    TransactionDetail?: {
        RRN?: string;
        RefNum?: string;
        MaskedPan?: string;
        TerminalNumber?: number;
        OrginalAmount?: number;
        AffectiveAmount?: number;
        StraceDate?: string;
        StraceNo?: string;
    };
}

// دریافت توکن از SEP
export async function createSepToken({
    amount,
    orderId,
    mobile,
}: {
    amount: number;
    orderId: string;
    mobile?: string;
}) {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
        throw new Error("Invalid SEP payment amount");
    }

    const redirectUrl =
        `${getAppUrl()}/api/payments/callback`;

    const response = await fetch(SEP_TOKEN_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({
            Action: "Token",
            TerminalId: getTerminalId(),
            Amount: amount,
            ResNum: orderId,
            RedirectUrl: redirectUrl,
            ...(mobile
                ? { CellNumber: mobile.replace(/^0/, "") }
                : {}),
            TokenExpiryInMin: 20,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
    });

    const result = await readJson<SepTokenResponse>(response);

    if (!response.ok || result.status !== 1 || !result.token) {
        throw new Error(
            `SEP token error: ${result.errorDesc ?? result.errorCode ?? response.status}`
        );
    }

    return {
        token: result.token,
    };
}

// آدرس صفحه واسط هدایت به پرداخت
export function getSepPaymentUrl(paymentId: string) {
    return `${getAppUrl()}/api/payments/sep/redirect?paymentId=${encodeURIComponent(paymentId)}`;
}

// آدرس اصلی صفحه پرداخت
export function getSepGatewayUrl() {
    return SEP_PAYMENT_URL;
}

// تایید تراکنش
export async function verifySepPayment({
    refNum,
    expectedAmount,
}: {
    refNum: string;
    expectedAmount: number;
}) {
    const response = await fetch(SEP_VERIFY_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({
            RefNum: refNum,
            TerminalNumber: Number(getTerminalId()),
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
    });

    const result = await readJson<SepVerifyResponse>(response);

    const detail = result.TransactionDetail;

    const success =
        response.ok &&
        result.Success === true &&
        result.ResultCode === 0 &&
        !!detail &&
        String(detail.RefNum) === refNum &&
        Number(detail.TerminalNumber) === Number(getTerminalId()) &&
        Number(detail.OrginalAmount) === expectedAmount;

    return {
        success,
        resultCode: result.ResultCode ?? -200,
        message: result.ResultDescription ?? "SEP verification failed",
        detail,
    };
}
