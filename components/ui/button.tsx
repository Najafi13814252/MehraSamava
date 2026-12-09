import { cn } from "@/lib/cn"
import { cva, type VariantProps } from "class-variance-authority"

type ButtonProps = React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants>

const buttonVariants = cva(
    "rounded-lg text-base font-semibold w-fit duration-150 cursor-pointer",
    {
        variants: {
            variant: {
                default: "bg-primary text-primary-foreground hover:bg-primary/90",
                secondry: "bg-background text-foreground hover:bg-primary hover:text-white ",
                user: "bg-background text-[#767676] border border-[#EDEDED] ",
                outline: "border border-primary bg-background text-primary",
            },
            size: {
                default:
                    "px-4 py-2",
                lg: "px-6 py-3",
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
