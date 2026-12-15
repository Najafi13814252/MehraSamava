import { NextResponse } from "next/server"

// Retired: membership must not be disclosed before proving possession of a phone.
export async function POST() {
    return NextResponse.json({ success: false, message: "از مسیر ورود استفاده کنید." }, {
        status: 410, headers: { "Cache-Control": "no-store" },
    })
}
