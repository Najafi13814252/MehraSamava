import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"

export default function EmptyState({ title, description, href, action }: {
    title: string; description: string; href?: string; action?: string
}) {
    return (
        <section className="empty-state">
            <p className="eyebrow">هنوز چیزی اینجا نیست</p>
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="mx-auto max-w-md text-sm leading-7 text-foreground-2">{description}</p>
            {href && action && <Link href={href} className={buttonVariants({ size: "lg" })}>{action}</Link>}
        </section>
    )
}
