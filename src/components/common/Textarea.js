"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils/cn";

const Textarea = forwardRef(function Textarea(
  {
    label,
    error,
    helperText,
    className = "",
    wrapperClassName = "",
    rows = 4,
    id,
    required = false,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const textareaId = id || generatedId;

  return (
    <div className={cn("w-full space-y-1.5", wrapperClassName)}>
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
          {required && <span className="ml-1 text-[var(--status-danger)]">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={cn(
          "w-full rounded-[var(--radius-md)] border bg-[var(--surface-card)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 focus:border-[var(--brand-primary)] disabled:bg-[var(--surface-muted)]",
          error ? "border-[var(--status-danger)]" : "border-[var(--border-default)]",
          className
        )}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <p className="text-xs font-medium text-[var(--status-danger)]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[var(--text-muted)]">{helperText}</p>
      )}
    </div>
  );
});

export default Textarea;
