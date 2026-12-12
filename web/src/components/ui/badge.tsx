import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tracking-wide",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--kseb-success-bg)] text-[var(--kseb-success-text)] border border-[var(--kseb-success-border)]",
        secondary:
          "bg-[var(--kseb-info-bg)] text-[var(--kseb-info-text)] border border-[var(--kseb-info-border)]",
        highlight:
          "bg-[var(--kseb-warning-bg)] text-[var(--kseb-warning-text)] border border-[var(--kseb-warning-border)]",
        destructive:
          "bg-[var(--kseb-error-bg)] text-[var(--kseb-error-text)] border border-[var(--kseb-error-border)]",
        muted:
          "bg-[var(--kseb-surface-muted)] text-[var(--kseb-muted)] border border-[var(--kseb-border)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
