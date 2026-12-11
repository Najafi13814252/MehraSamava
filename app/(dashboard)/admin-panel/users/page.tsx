import { Suspense } from "react"
import PageHeader from "../../_components/page-header";
import UsersTable from "./_components/users-table";
import PageLoading from "../../_components/page-loading";

export default function UsersPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string; page?: string }>
}) {
    return (
        <>
            <PageHeader title="کاربران" description="اعضای باشگاه و سوابق خرید آن‌ها" />
            <Suspense fallback={<PageLoading />}>
                <UsersTable searchParams={searchParams} />
            </Suspense>
        </>
    )
}