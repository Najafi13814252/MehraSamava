export default function PageLoading({ label = "در حال آماده‌سازی صفحه…", cards = false }: { label?: string; cards?: boolean }) {
    return (
        <div role="status" aria-live="polite" aria-busy="true" className="page-shell space-y-6 py-8">
            <p className="text-sm text-foreground-2">{label}</p>
            <div aria-hidden="true" className="skeleton h-8 w-48 rounded-lg" />
            <div aria-hidden="true" className={cards ? "book-grid" : "space-y-4"}>
                {Array.from({ length: cards ? 4 : 3 }, (_, i) => <div key={i} className={`skeleton rounded-2xl ${cards ? "h-72" : "h-24"}`} />)}
            </div>
            <span className="sr-only">لطفاً کمی صبر کنید.</span>
        </div>
    )
}
