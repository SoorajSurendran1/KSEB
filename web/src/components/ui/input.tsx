import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex min-h-[44px] w-full rounded-lg border border-[var(--kseb-border)] bg-[var(--kseb-surface)] px-3.5 py-2 text-base text-[var(--kseb-text)] placeholder:text-[var(--kseb-placeholder)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kseb-primary)] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
