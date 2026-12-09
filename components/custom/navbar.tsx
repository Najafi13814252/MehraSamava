import Image from "next/image"
import { Button } from "../ui/button"
import Link from "next/link"
import { getCurrentUser } from "@/lib/auth/session"
import { Suspense } from "react"

function Navbar() {
    return (
        <nav className="flex justify-between items-center py-1 pl-2 border-b border-gray-middle">
            <Link href="/" className="cursor-pointer">
                <Image src="/mehra-logo.svg" width={52} height={52} alt="logo" />
            </Link>

            <Suspense>
                <AuthHandler />
            </Suspense>
        </nav>
    )
}

export default Navbar

async function AuthHandler() {
    const user = await getCurrentUser()

    return (
        <>
            {user ? (
                <div className="flex items-center gap-x-2">
                    <p className="text-sm">کتابخانه من</p>

                    <Link href="/login">
                        <Button variant="user">حساب کاربری</Button>
                    </Link>
                </div>
            ) : (
                <Link href="/login">
                    <Button>ورود | ثبت‌نام</Button>
                </Link>
            )}
        </>
    )
}