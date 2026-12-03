"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  FolderTree,
  Globe,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { SITE_CONFIG } from "@/config/site";
import { THEME_TOKENS } from "@/config/theme";
import { hasPermission, isAdminRole } from "@/lib/permissions/roles";
import Button from "@/components/common/Button";
import Badge from "@/components/common/Badge";
import { Skeleton } from "@/components/common/Skeleton";
import { cn } from "@/lib/utils/cn";

const ICON_MAP = {
  LayoutDashboard,
  Globe,
  Home,
  BookOpen,
  FolderTree,
  Users,
  Briefcase,
  ClipboardList,
  GraduationCap,
  Award,
  ShieldCheck,
  TrendingUp,
  Building2,
  FileSpreadsheet,
  Bell,
  Mail,
  UserCog,
  Settings,
};

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userProfile, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role = userProfile?.role;
  const authorized = Boolean(user && isAdminRole(role));

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  const allowedNavItems = useMemo(() => {
    return SITE_CONFIG.adminNavLinks.filter(
      (item) => !item.permission || hasPermission(role, item.permission)
    );
  }, [role]);

  const currentNavItem = useMemo(
    () => SITE_CONFIG.adminNavLinks.find((item) => pathname?.startsWith(item.href)),
    [pathname]
  );

  if (loading) {
    return (
      <div className="container-page py-12 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-background)] p-4">
        <div className="max-w-md w-full rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-card)] p-8 text-center space-y-4 shadow-[var(--shadow-md)]">
          <ShieldAlert className="mx-auto h-10 w-10 text-[var(--status-danger)]" />
          <h1 className="text-xl font-bold">Admin Access Required</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your account does not have administrator privileges. Contact your Super Admin or return
            to the Student Portal.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/student/dashboard">
              <Button variant="outline">Student Dashboard</Button>
            </Link>
            <Button variant="ghost" onClick={logout}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-[var(--surface-background)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-68 flex flex-col border-r border-[var(--border-default)] bg-[var(--surface-card)] transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-default)] px-5">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] font-bold">
              E
            </span>
            <div>
              <span className="font-bold tracking-tight block leading-none">
                {THEME_TOKENS.brand.name}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Admin Panel
              </span>
            </div>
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
          {allowedNavItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || LayoutDashboard;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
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
            <span>View Public Website</span>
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--border-default)] bg-[var(--surface-card)] px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-[var(--radius-md)] border border-[var(--border-default)] p-2"
              aria-label="Open admin navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm">
              <Link href="/admin/dashboard" className="text-[var(--text-muted)] hover:underline">
                Admin
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span className="font-semibold text-[var(--text-primary)] truncate">
                {currentNavItem?.label || "Workspace"}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/notifications"
              className="rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <Badge variant="outline" className="hidden sm:inline-flex capitalize">
              {String(role).replace(/_/g, " ")}
            </Badge>
            <div className="text-right hidden md:block">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {userProfile?.fullName || "Admin"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">{userProfile?.email}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
