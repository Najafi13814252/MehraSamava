import Link from "next/link"
import { ReactNode } from "react"
export default function TransactionLayout({ children }: { children: ReactNode }) {
 return <div className="min-h-screen bg-gray-light"><header className="border-b border-gray-middle bg-white"><div className="transaction-shell flex flex-wrap items-center justify-between gap-4 !py-5"><h1 className="font-bold">سبد خرید</h1><Link href="/library" className="text-sm text-primary">ادامهٔ انتخاب کتاب ←</Link></div></header><main id="main-content" className="transaction-shell">{children}</main></div>
}
