import Image from "next/image"
import { Button } from "../ui/button"
import Link from "next/link"
import { getCurrentUser } from "@/lib/auth/session"
import { Suspense } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ShoppingCart02Icon, User } from "@hugeicons/core-free-icons"

function Navbar() {
    return (
        <nav className="flex justify-between items-center py-1 pl-4 border-b border-gray-middle">
            <Link href="/" className="cursor-pointer">
                <Image src="/mehra-logo.svg" width={54} height={54} alt="logo" />
            </Link>

            <Suspense fallback={<NavbarSkleton />}>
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
                    <div className="flex items-center gap-x-4">
                        <Link href="/cart">
                            <HugeiconsIcon icon={ShoppingCart02Icon} className="size-6 text-foreground-1"/>
                        </Link>
                        <Link href="/profile">
                            <HugeiconsIcon icon={User} className="size-6 text-foreground-1"/>
                        </Link>
                        {user.role === "ADMIN" && (
                            <Link href="/admin-panel">
                                <Button>پنل ادمین</Button>
                            </Link>
                        )}
                    </div>
            ) : (
                <Link href="/login">
                    <Button>ورود | ثبت‌نام</Button>
                </Link>
            )}
        </>
    )
}

function NavbarSkleton() {
    return(
        <div className="w-32 h-10 rounded-lg animate-pulse bg-gray-middle" />
    )
}