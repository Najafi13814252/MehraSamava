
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

        // بررسی وجود کاربر در دیتابیس
        const existingUser = await prisma.user.findUnique({
            where: { mobile },
            select: { id: true, name: true },
        });

        // برای کاربر جدید، نام الزامی است.
        // برای کاربر قدیمی، نام از دیتابیس خوانده می‌شود.
        const otpName = existingUser?.name ?? name?.trim();

        if (!otpName || otpName.length < 2) {
            return NextResponse.json(
                {
                    success: false,
                    message: "لطفاً نام خود را وارد کنید.",
                },
                { status: 400 }
            );
        }

        // محدودیت ارسال مجدد: ۶۰ ثانیه
        const existingOtp = await prisma.otp.findUnique({
            where: { mobile },
        });

        if (
            existingOtp &&
            Date.now() - existingOtp.createdAt.getTime() < 60 * 1000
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
        const codeHash = hashOtp(mobile, code);

        const expiresAt = new Date(
            Date.now() +
            Number(process.env.OTP_EXPIRES_IN || 120) * 1000
        );

        await prisma.otp.upsert({
            where: { mobile },

            create: {
                mobile,
                name: otpName,
                codeHash,
                expiresAt,
                attempts: 0,
            },

            update: {
                name: otpName,
                codeHash,
                expiresAt,
                attempts: 0,
                createdAt: new Date(),
            },
        });

        // ارسال پیامک
        try {
            await sendOtpSms({ mobile, code });
        } catch (error) {
            await prisma.otp.deleteMany({
                where: {
                    mobile,
                    codeHash,
                },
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

        // فقط در محیط توسعه و حالت Sandbox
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
