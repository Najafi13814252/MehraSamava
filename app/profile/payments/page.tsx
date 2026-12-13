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