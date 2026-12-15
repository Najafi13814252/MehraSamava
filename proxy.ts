import { NextRequest, NextResponse } from "next/server"
import { getUserForSessionToken } from "@/lib/auth/session"
import { safeReturnTo } from "@/lib/navigation"

const protectedPrefixes = ["/cart", "/profile", "/checkout", "/payment"]

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl

    const token = request.cookies.get("auth_session")?.value
    const isLoggedIn = Boolean(token && await getUserForSessionToken(token))

    // کاربر واردشده نیازی به صفحه اصلی و لاگین ندارد
    if (isLoggedIn && pathname === "/login") {
        return NextResponse.redirect(new URL(safeReturnTo(request.nextUrl.searchParams.get("next")), request.url))
    }

    // مسیرهای نیازمند ورود
    const isProtected = /^\/library\/[^/]+\/(listen|chapters)(\/|$)/.test(pathname) || protectedPrefixes.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    )

    if (isProtected && !isLoggedIn) {
        const login = new URL("/login", request.url)
        login.searchParams.set("next", pathname + request.nextUrl.search)
        return NextResponse.redirect(login)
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
        "/cart/:path*",
        "/profile/:path*",
    ],
}
