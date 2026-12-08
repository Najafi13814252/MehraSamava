import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { generateOtp, hashOtp } from "@/lib/auth/otp";
import { sendOtpSchema } from "@/schemas/auth";
import { sendOtpSms } from "@/lib/sms";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const validation = sendOtpSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "اطلاعات وارد شده معتبر نیست",
                    errors: validation.error.flatten(),
                },
                { status: 400 }
            );
        }

        const { name, mobile } = validation.data;

        // محدودیت ارسال مجدد: ۶۰ ثانیه
        const existingOtp = await prisma.otp.findUnique({
            where: { mobile },
        });

        if (
            existingOtp &&
            Date.now() - existingOtp.createdAt.getTime() <
            60 * 1000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "لطفاً یک دقیقه دیگر تلاش کنید",
                },
                { status: 429 }
            );
        }

        const code = generateOtp();

        const expiresAt = new Date(
            Date.now() +
            Number(process.env.OTP_EXPIRES_IN || 120) *
            1000
        );

        // ابتدا OTP را در دیتابیس ذخیره می‌کنیم.
        await prisma.otp.upsert({
            where: { mobile },

            create: {
                mobile,
                name,
                codeHash: hashOtp(mobile, code),
                expiresAt,
                attempts: 0,
            },

            update: {
                name,
                codeHash: hashOtp(mobile, code),
                expiresAt,
                attempts: 0,
                createdAt: new Date(),
            },
        });

        // ارسال OTP
        try {
            await sendOtpSms({ mobile, code });
        } catch (error) {
            // اگر ارسال ناموفق بود، OTP را حذف می‌کنیم.
            await prisma.otp.deleteMany({
                where: { mobile },
            });

            console.error("SMS Error:", error);

            return NextResponse.json(
                {
                    success: false,
                    message: "ارسال پیامک با خطا مواجه شد",
                },
                { status: 502 }
            );
        }

        const response: {
            success: boolean;
            message: string;
            debugOtp?: string;
        } = {
            success: true,
            message: "کد تایید با موفقیت ارسال شد",
        };

        // فقط برای تست Sandbox در محیط Development
        if (
            process.env.SMS_MODE === "sandbox" &&
            process.env.NODE_ENV === "development"
        ) {
            response.debugOtp = code;
        }

        return NextResponse.json(response);
    } catch (error) {
        console.error("Send OTP Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "خطای داخلی سرور",
            },
            { status: 500 }
        );
    }
}