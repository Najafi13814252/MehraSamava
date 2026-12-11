export default function PageLoading() {
    return (
        <div className="space-y-6 animate-pulse" role="status" aria-label="در حال بارگذاری">
            <div className="space-y-2">
                <div className="h-6 w-40 bg-gray-low rounded" />
                <div className="h-4 w-64 bg-gray-low rounded" />
            </div>
            <div className="bg-white border border-gray-middle rounded-lg h-64" />
        </div>
    )
}