"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils/cn";

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    leftIcon,
    rightElement,
    className = "",
    wrapperClassName = "",
    id,
    required = false,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={cn("w-full space-y-1.5", wrapperClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
          {required && <span className="ml-1 text-[var(--status-danger)]">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-[var(--text-muted)]">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full h-10 rounded-[var(--radius-md)] border bg-[var(--surface-card)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 focus:border-[var(--brand-primary)] disabled:bg-[var(--surface-muted)] disabled:cursor-not-allowed",
            leftIcon ? "pl-10" : "",
            rightElement ? "pr-10" : "",
            error
              ? "border-[var(--status-danger)] focus:ring-[var(--status-danger)]/20"
              : "border-[var(--border-default)]",
            className
          )}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {rightElement && <div className="absolute right-2.5 flex items-center">{rightElement}</div>}
      </div>
      {error && <p className="text-xs font-medium text-[var(--status-danger)]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[var(--text-muted)]">{helperText}</p>
      )}
    </div>
  );
});

export default Input;
