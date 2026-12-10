import { ReactNode } from "react"

export default function PageHeader({
    title, description, action,
}: { title: string; description?: string; action?: ReactNode }) {
    return (
        <div className="flex items-center justify-between mb-6">
            <div>
                <h1 className="text-lg font-bold">{title}</h1>
                {description && <p className="text-sm text-foreground-2 mt-1">{description}</p>}
            </div>
            {action}
        </div>
    )
}