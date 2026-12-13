import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 text-center whitespace-normal sm:whitespace-nowrap rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kseb-highlight)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 min-h-[44px] px-4 py-2 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--kseb-primary)] text-white hover:bg-[var(--kseb-primary-hover)] shadow-xs",
        secondary:
          "bg-[var(--kseb-secondary)] text-white hover:bg-[var(--kseb-secondary-hover)] shadow-xs",
        outline:
          "border border-[var(--kseb-border)] bg-[var(--kseb-surface)] text-[var(--kseb-text)] hover:bg-[var(--kseb-surface-muted)]",
        ghost: "text-[var(--kseb-text)] hover:bg-[var(--kseb-surface-muted)]",
        highlight:
          "bg-[var(--kseb-highlight)] text-[var(--kseb-text)] hover:brightness-95 font-bold",
        destructive:
          "bg-[var(--kseb-danger)] text-white hover:brightness-90",
      },
      size: {
        default: "min-h-[44px] px-4 py-2 text-sm",
        sm: "min-h-[44px] min-w-[44px] xl:min-h-[38px] xl:min-w-0 px-3 py-1.5 text-xs",
        lg: "min-h-[48px] px-6 py-3 text-base",
        icon: "min-h-[44px] min-w-[44px] p-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
