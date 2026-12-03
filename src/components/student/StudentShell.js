"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  TrendingUp,
  User,
  X,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { SITE_CONFIG } from "@/config/site";
import { THEME_TOKENS } from "@/config/theme";
import Button from "@/components/common/Button";
import { Skeleton } from "@/components/common/Skeleton";
import { cn } from "@/lib/utils/cn";

const ICON_MAP = {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  Award,
  GraduationCap,
  TrendingUp,
  User,
  Settings,
};

export default function StudentShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userProfile, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="container-page py-12 space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-[var(--surface-background)]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-[var(--border-default)] bg-[var(--surface-card)] transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-default)] px-5">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] font-bold">
              E
            </span>
            <span className="font-bold tracking-tight">{THEME_TOKENS.brand.name}</span>
          </Link>
          <button
            type="button"
            className="lg:hidden p-1 text-[var(--text-muted)]"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {SITE_CONFIG.studentNavLinks.map((item) => {
            const Icon = ICON_MAP[item.icon] || LayoutDashboard;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-default)] p-3 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Back to Public Website</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-[var(--status-danger)]"
            onClick={handleLogout}
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-card)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-[var(--radius-md)] border border-[var(--border-default)] p-2"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h2 className="text-sm font-semibold text-[var(--text-primary)] truncate">
              Student Portal
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {userProfile?.fullName || user.displayName || "Student"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {userProfile?.phoneNumber || user.email}
              </p>
            </div>
            <Link href="/student/profile">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-muted)] border border-[var(--border-default)] text-sm font-bold">
                {(userProfile?.fullName || user.displayName || "S").charAt(0).toUpperCase()}
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
