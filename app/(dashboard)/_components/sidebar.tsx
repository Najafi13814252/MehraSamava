"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Home01Icon, Image01Icon, UserMultipleIcon,
  Book02Icon, Gift,
  CreditCardIcon,
  Logout,
} from "@hugeicons/core-free-icons"
import { cn } from "@/lib/cn"

const items = [
  { href: "/admin-panel", label: "نمای کلی", icon: Home01Icon },
  { href: "/admin-panel/banners", label: "بنرها", icon: Image01Icon },
  { href: "/admin-panel/users", label: "کاربران", icon: UserMultipleIcon },
  { href: "/admin-panel/payments", label: "پرداخت‌ها", icon: CreditCardIcon },
  { href: "/admin-panel/books", label: "کتاب‌ها", icon: Book02Icon },
  { href: "/admin-panel/contests", label: "مسابقه و قرعه‌کشی", icon: Gift },
  { href: "/library", label: "خروج از پنل", icon: Logout },
]

export default function Sidebar({ adminName }: { adminName: string }) {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex fixed top-0 right-0 h-screen w-64 flex-col bg-white border-l border-gray-middle">
      <Link href="/admin-panel" className="flex items-center gap-x-2 p-4 border-b border-gray-middle">
        <Image src="/mehra-logo.svg" width={40} height={40} alt="logo" />
        <span className="font-bold text-sm">پنل مدیریت باشگاه</span>
      </Link>

      <nav className="flex-1 p-3 space-y-1">
        {items.map(({ href, label, icon }) => {
          const active =
            href === "/admin-panel" ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-x-2 rounded-lg px-3 py-2.5 text-sm duration-150",
                active
                  ? "bg-primary/10 text-primary font-semibold border-r-4 border-primary"
                  : "text-foreground-1 hover:bg-gray-light"
              )}
            >
              <HugeiconsIcon icon={icon} className="size-5" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-gray-middle text-xs text-foreground-2">
        {adminName}
      </div>
    </aside>
  )
}