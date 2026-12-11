export default function Skeleton({ className = "h-28" }: { className?: string }) {
    return <div className={`bg-white border border-gray-middle rounded-lg animate-pulse ${className}`} />
}