import { cn } from "@/lib/utils/cn";

const BADGE_VARIANTS = {
  neutral: "bg-[var(--surface-muted)] text-[var(--text-secondary)] border-[var(--border-default)]",
  primary: "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-transparent",
  cta: "bg-[var(--brand-cta)] text-[var(--brand-cta-foreground)] border-transparent",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-orange-50 text-orange-700 border-orange-200",
  danger: "bg-red-50 text-red-700 border-red-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  outline: "bg-transparent text-[var(--brand-primary)] border-[var(--border-strong)]",
};

export default function Badge({ children, variant = "neutral", className = "" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}
