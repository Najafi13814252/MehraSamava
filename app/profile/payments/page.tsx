import { privateMetadata } from "@/lib/seo"

export const metadata = privateMetadata("تاریخچه پرداخت‌ها", "مشاهده وضعیت پرداخت‌ها و سوابق خرید کتاب صوتی در حساب کاربری.")

import { Suspense } from "react"
import UserPayments from "./_components/user-payments"
import UserPaymentSkeleton from "./_components/payment-skeleton"

function UserPaymentsPage() {
  return (
    <Suspense fallback={<UserPaymentSkeleton />}>
        <UserPayments />
    </Suspense>
  )
}

export default UserPaymentsPage