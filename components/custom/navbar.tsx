import Image from "next/image"
import { Button } from "../ui/button"
import Link from "next/link"
import { getCurrentUser } from "@/lib/auth/session"
import { Suspense } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ShoppingBag03Icon } from "@hugeicons/core-free-icons"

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

                    <div className="flex items-center gap-2">
                        <Link href="/login">
                            <Button variant="user">حساب کاربری</Button>
                        </Link>
                        {user.role === "ADMIN" && (
                            <Link href="/admin-panel/users">
                                <Button>پنل ادمین</Button>
                            </Link>
                        )}
                    </div>
                </div>
            ) : (
                <Link href="/login">
                    <Button>ورود | ثبت‌نام</Button>
                </Link>
            )}
        </>
    )
}