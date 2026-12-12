
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const mobile = String(body.mobile ?? "").trim();

        if (!/^09\d{9}$/.test(mobile)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "شماره موبایل معتبر نیست.",
                },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { mobile },
            select: { id: true },
        });

        return NextResponse.json({
            success: true,
            exists: Boolean(user),
        });
    } catch (error) {
        console.error("Check Mobile Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "خطای داخلی سرور",
            },
            { status: 500 }
        );
    }
}
