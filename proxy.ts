import { NextRequest, NextResponse } from "next/server"

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl

    const sessionToken = request.cookies.get("auth_session")?.value

    const isLoggedIn = Boolean(sessionToken)

    if (pathname === "/" && isLoggedIn) {
        return NextResponse.redirect(
            new URL("/library", request.url)
        )
    }

    if (pathname.startsWith("/library") && !isLoggedIn) {
        return NextResponse.redirect(
            new URL("/login", request.url)
        )
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        "/",
        "/library/:path*",
    ],
}
