export default function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="bg-white border border-gray-middle rounded-lg p-4">
            <p className="text-sm text-foreground-2">{label}</p>
            <p className="text-2xl font-bold mt-2">{value}</p>
        </div>
    )
}