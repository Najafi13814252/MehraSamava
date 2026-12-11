export default function StatCard({
    label, value, hint,
}: { label: string; value: string; hint?: string }) {
    return (
        <div className="bg-white border border-gray-middle rounded-lg p-4">
            <p className="text-sm text-foreground-2">{label}</p>
            <p className="text-2xl font-bold mt-2">{value}</p>
            {hint && <p className="text-xs text-foreground-2 mt-1">{hint}</p>}
        </div>
    )
}