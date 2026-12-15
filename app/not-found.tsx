import EmptyState from "@/components/feedback/empty-state"

export default function NotFound() {
    return <main className="page-shell py-16"><EmptyState title="این صفحه پیدا نشد" description="ممکن است نشانی تغییر کرده یا این محتوا دیگر منتشر نباشد. از فهرست کتاب‌ها ادامه دهید." href="/library" action="دیدن کتاب‌های صوتی" /></main>
}
