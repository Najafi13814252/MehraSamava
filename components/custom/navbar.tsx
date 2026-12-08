import Image from "next/image"
import { Button } from "../ui/button"
import Link from "next/link"

function Navbar() {
    return (
        <nav className="flex justify-between items-center py-2.5 mx-32">
            <Image src="/mehra-logo.svg" width={80} height={80} alt="logo" />

            <Link href="/login">
                <Button>ورود | ثبت‌نام</Button>
            </Link>
        </nav>
    )
}

export default Navbar