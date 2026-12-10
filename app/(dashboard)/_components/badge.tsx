import { cn } from "@/lib/cn"

const tones = {
    success: "bg-green-50 text-green-700",
    danger: "bg-primary/10 text-primary",
    warning: "bg-amber-50 text-amber-700",
    neutral: "bg-gray-low text-foreground-1",
}

export default function Badge({
    tone = "neutral", children,
}: { tone?: keyof typeof tones; children: React.ReactNode }) {
    return (
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone])}>
            {children}
        </span>
    )
}