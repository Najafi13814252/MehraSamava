interface SendOtpParams {
    mobile: string;
    code: string;
}

interface SmsIrResponse {
    status: number;
    message: string;
    data?: {
        messageId?: number;
        cost?: number;
    };
}

export async function sendOtpSms({
    mobile,
    code,
}: SendOtpParams): Promise<SmsIrResponse> {
    const apiKey = process.env.SMS_IR_API_KEY;
    const templateId = Number(
        process.env.SMS_IR_TEMPLATE_ID
    );

    if (!apiKey || !templateId) {
        throw new Error("SMS.ir configuration is missing");
    }

    const response = await fetch(
        "https://api.sms.ir/v1/send/verify",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-API-KEY": apiKey,
            },

            body: JSON.stringify({
                mobile,
                templateId,

                parameters: [
                    {
                        name: "Code",
                        value: code,
                    },
                ],
            }),

            cache: "no-store",
            signal: AbortSignal.timeout(10000),
        }
    );

    if (!response.ok) {
        throw new Error(
            `SMS.ir HTTP error: ${response.status}`
        );
    }

    const result =
        (await response.json()) as SmsIrResponse;

    if (result.status !== 1) {
        throw new Error(
            result.message || "SMS sending failed"
        );
    }

    return result;
}