import { Suspense } from "react"
import PageHeader from "../../_components/page-header";
import PageLoading from "../../_components/page-loading";
import PaymentsTable from "./_components/payments-table";


export default function PaymentsPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string; page?: string; status?: string }>
}) {
    return (
        <>
            <PageHeader title="پرداخت‌ها" description="تراکنش‌های درگاه و وضعیت هرکدام" />
            <Suspense fallback={<PageLoading />}>
                <PaymentsTable searchParams={searchParams} />
            </Suspense>
        </>
    )
}