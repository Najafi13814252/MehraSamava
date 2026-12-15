import { cn } from "@/lib/cn"
import { cva, type VariantProps } from "class-variance-authority"

type ButtonProps = React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants>

const buttonVariants = cva(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold w-fit duration-150 cursor-pointer",
    {
        variants: {
            variant: {
                default: "bg-primary text-primary-foreground hover:bg-primary/90",
                secondry: "bg-background text-foreground hover:bg-primary hover:text-white ",
                user: "bg-background text-foreground-2 border border-gray-low ",
                outline: "border border-primary bg-background text-primary",
            },
            size: {
                default:
                    "p-2",
                lg: "px-6 py-2",
                full: "w-full",
                icon: "size-9",
                "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
                "icon-sm": "size-8",
                "icon-lg": "size-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

function Button({
    className,
    variant = "default",
    size = "default",
    ...props
}: ButtonProps) {
    return (
        <button
            data-slot="button"
            className={cn(buttonVariants({ variant, size, className }))}
            {...props}
        />
    )
}

export { Button, buttonVariants }
