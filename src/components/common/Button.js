"use client";

import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--brand-cta)] text-[var(--brand-cta-foreground)] hover:bg-[var(--brand-cta-hover)] shadow-sm",
  navy:
    "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] hover:bg-[var(--brand-primary-hover)] shadow-sm",
  secondary:
    "bg-[var(--brand-secondary)] text-[var(--brand-secondary-foreground)] hover:bg-[var(--brand-secondary-hover)]",
  outline:
    "border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--brand-primary)] hover:bg-[var(--surface-muted)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--brand-primary)]",
  danger:
    "bg-[var(--status-danger)] text-white hover:opacity-90 shadow-sm",
};

const SIZE_CLASSES = {
  sm: "h-9 px-3.5 text-sm rounded-[var(--radius-md)]",
  md: "h-10 px-4.5 text-sm rounded-[var(--radius-md)]",
  lg: "h-12 px-6 text-base rounded-[var(--radius-lg)]",
};

const Button = forwardRef(function Button(
  {
    children,
    className = "",
    variant = "primary",
    size = "md",
    type = "button",
    loading = false,
    disabled = false,
    leftIcon = null,
    rightIcon = null,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-cta)] focus-visible:ring-offset-2 disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
});

export default Button;
