import { NextRequest, NextResponse } from "next/server"

const protectedPrefixes = ["/library", "/checkout", "/payment", "/contest"]

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl

    const isLoggedIn = Boolean(request.cookies.get("auth_session")?.value)

    // کاربر واردشده نیازی به صفحه اصلی و لاگین ندارد
    if (isLoggedIn && (pathname === "/" || pathname === "/login")) {
        return NextResponse.redirect(new URL("/library", request.url))
    }

    // مسیرهای نیازمند ورود
    const isProtected = protectedPrefixes.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )

    if (isProtected && !isLoggedIn) {
        return NextResponse.redirect(new URL("/login", request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        "/",
        "/login",
        "/library/:path*",
        "/checkout/:path*",
        "/payment/:path*",
        "/contest/:path*",
    ],
}