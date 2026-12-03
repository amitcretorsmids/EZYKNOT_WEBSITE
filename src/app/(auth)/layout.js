import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { THEME_TOKENS } from "@/config/theme";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-background)]">
      <header className="border-b border-[var(--border-default)] bg-[var(--surface-card)]">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] font-bold">
              E
            </span>
            <span className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
              {THEME_TOKENS.brand.name}
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
