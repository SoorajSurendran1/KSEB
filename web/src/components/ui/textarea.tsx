import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[100px] w-full rounded-lg border border-[var(--kseb-border)] bg-[var(--kseb-surface)] px-3.5 py-2.5 text-base text-[var(--kseb-text)] placeholder:text-[var(--kseb-placeholder)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kseb-primary)] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
