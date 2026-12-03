import { cn } from "@/lib/utils/cn";

export function Card({ children, className = "", hoverable = false, ...props }) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] shadow-[var(--shadow-sm)]",
        hoverable &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)] hover:border-[var(--border-strong)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }) {
  return <div className={cn("p-5 pb-3", className)}>{children}</div>;
}

export function CardTitle({ children, className = "" }) {
  return (
    <h3 className={cn("text-lg font-semibold text-[var(--text-primary)]", className)}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = "" }) {
  return (
    <p className={cn("mt-1 text-sm text-[var(--text-secondary)]", className)}>{children}</p>
  );
}

export function CardContent({ children, className = "" }) {
  return <div className={cn("p-5 pt-2", className)}>{children}</div>;
}

export function CardFooter({ children, className = "" }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-[var(--border-default)] px-5 py-3.5",
        className
      )}
    >
      {children}
    </div>
  );
}
