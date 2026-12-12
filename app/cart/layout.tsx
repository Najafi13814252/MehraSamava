import { ReactNode } from "react"

export default function CartLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col">
            <header className="border-b border-gray-middle p-3 text-sm font-bold">سبد خرید</header>
            <main className="flex-1 px-4 pb-28 pt-4">{children}</main>
        </div>
    )
}