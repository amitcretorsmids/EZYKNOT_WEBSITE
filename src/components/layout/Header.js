"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  LayoutGrid,
  LogIn,
  LogOut,
  LayoutDashboard,
  Menu,
  Search,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  X,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { fetchPublishedCategories } from "@/services/publicService";
import { SITE_CONFIG } from "@/config/site";
import { THEME_TOKENS } from "@/config/theme";
import Button from "@/components/common/Button";
import { cn } from "@/lib/utils/cn";

export default function Header({ navLinks = SITE_CONFIG.defaultNavLinks }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const megaRef = useRef(null);
  const moreRef = useRef(null);

  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCollegesView = pathname?.startsWith("/colleges");
  const { user, userProfile, isAdmin, logout, loading } = useAuth();

  useEffect(() => {
    fetchPublishedCategories()
      .then((list) => setCategories(list.slice(0, 8)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileOpen(false);
    setSearchOpen(false);
    router.push(q ? `/courses?q=${encodeURIComponent(q)}` : "/courses");
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push("/");
  };

  const desktopLinks = [
    { label: "Home", href: "/" },
    { label: "Colleges", href: "/colleges" },
    { label: "Categories", href: "/categories" },
    { label: "Internships", href: "/internship" },
    { label: "Rank Predictor", href: "/rank-predictor" },
    { label: "Verify Certificate", href: "/verify-certificate" },
    { label: "Blog", href: "/blog" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#faf8f4]/85 backdrop-blur-md border-b border-[var(--border-default)]/80">
      {/* Main Sticky Navigation Bar */}
      <div>
        <div className="container-page flex h-18 md:h-20 items-center justify-between gap-2 xl:gap-4">
          {/* Left: Brand Logo + Explore Courses Button */}
          <div className="flex items-center gap-2.5 xl:gap-4 shrink-0">
            <Link
              href="/"
              className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-cta)] rounded-md"
            >
              <img
                src="/logos/ezyknot-logo.png"
                alt="EzyKnot Careers"
                className="h-10 sm:h-11 w-auto object-contain"
              />
            </Link>

            <div ref={megaRef} className="relative hidden lg:block">
              <Button
                variant="primary"
                size="sm"
                className="h-8 px-2.5 text-xs"
                onClick={() => setMegaOpen((prev) => !prev)}
                leftIcon={<LayoutGrid className="h-3.5 w-3.5" />}
                rightIcon={
                  <ChevronDown
                    className={cn("h-3 w-3 transition-transform", megaOpen && "rotate-180")}
                  />
                }
              >
                Explore Courses
              </Button>

              {megaOpen && (
                <div className="absolute left-0 top-full mt-2.5 w-[540px] rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-card)] p-5 shadow-[var(--shadow-lg)] z-50">
                  <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-3 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Browse by Category
                    </span>
                    <Link
                      href="/courses"
                      onClick={() => setMegaOpen(false)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-cta)] hover:underline"
                    >
                      View All Courses <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>

                  {categories.length === 0 ? (
                    <div className="py-4 text-sm text-[var(--text-secondary)] space-y-2">
                      <p>Categories published in the Admin Panel appear here automatically.</p>
                      <Link
                        href="/courses"
                        onClick={() => setMegaOpen(false)}
                        className="inline-block font-semibold text-[var(--brand-cta)] hover:underline"
                      >
                        Go to Courses Catalog &rarr;
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/categories/${cat.slug || cat.id}`}
                          onClick={() => setMegaOpen(false)}
                          className="rounded-[var(--radius-md)] border border-transparent p-2.5 hover:border-[var(--border-default)] hover:bg-[var(--surface-muted)] transition-colors"
                        >
                          <p className="text-sm font-semibold text-[var(--brand-primary)]">
                            {cat.name}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] line-clamp-1">
                            {cat.description || "Explore domain programs"}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Center: Clean Non-Overlapping Desktop Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
            {desktopLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : item.label === "Colleges"
                    ? isCollegesView
                    : item.label === "Rank Predictor"
                      ? pathname?.startsWith("/rank-predictor") && !isCollegesView
                      : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "rounded-[var(--radius-md)] px-2 xl:px-3 py-2 text-xs xl:text-sm font-medium transition-colors whitespace-nowrap",
                    active
                      ? "bg-[var(--brand-secondary)] text-[var(--brand-primary)] font-semibold"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--brand-primary)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* More Dropdown */}
            <div ref={moreRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-[var(--radius-md)] px-2 xl:px-3 py-2 text-xs xl:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer",
                  moreOpen
                    ? "bg-[var(--brand-secondary)] text-[var(--brand-primary)] font-semibold"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--brand-primary)]"
                )}
              >
                <span>More</span>
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform", moreOpen && "rotate-180")}
                />
              </button>

              {moreOpen && (
                <div className="absolute right-0 top-full mt-2.5 w-52 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] py-2 shadow-[var(--shadow-lg)] z-50">
                  {[
                    { label: "Career counselling", href: "/contact" },
                    { label: "About us", href: "/about" },
                    { label: "Contact and support", href: "/contact" },
                    { label: "Privacy policy", href: "/about" },
                  ].map((sub) => (
                    <Link
                      key={sub.label}
                      href={sub.href}
                      onClick={() => setMoreOpen(false)}
                      className="block px-4 py-2.5 text-sm font-medium text-[var(--brand-primary)] hover:bg-[var(--surface-muted)] transition-colors"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right: Search Toggle + Auth Actions */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search courses"
              title="Search courses"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-muted)] text-[var(--brand-primary)] hover:bg-[var(--brand-secondary)] transition-colors cursor-pointer"
            >
              {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>

            {!loading && user ? (
              <>
                {isAdmin && (
                  <Link href="/admin/dashboard">
                    <Button variant="outline" size="sm" leftIcon={<ShieldCheck className="h-4 w-4" />}>
                      Admin
                    </Button>
                  </Link>
                )}
                <Link href="/student/dashboard">
                  <Button variant="navy" size="sm" leftIcon={<LayoutDashboard className="h-4 w-4" />}>
                    {userProfile?.fullName?.split(" ")[0] || "Dashboard"}
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  aria-label="Logout"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm" leftIcon={<LogIn className="h-4 w-4" />}>
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="navy" size="sm" leftIcon={<UserPlus className="h-4 w-4" />}>
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex lg:hidden items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] p-2 text-[var(--brand-primary)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar (Prevents Navbar Crowding & Overlap) */}
      {searchOpen && (
        <div className="border-b border-[var(--border-default)] bg-[var(--surface-background)]">
          <div className="container-page py-3">
            <form onSubmit={handleQuickSearch} className="flex items-center gap-2.5 max-w-2xl mx-auto">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="search"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="What do you want to learn today? Search courses, skills, or categories..."
                  className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-card)] pl-10 pr-4 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-cta)]/25"
                />
              </div>
              <Button type="submit" size="md">
                Search
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-b border-[var(--border-default)] bg-[var(--surface-card)]">
          <div className="container-page py-4 space-y-4">
            <form onSubmit={handleQuickSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="What do you want to learn?"
                  aria-label="Search courses"
                  className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-muted)] pl-9 pr-3 text-sm text-[var(--text-primary)] focus:bg-[var(--surface-card)] focus:outline-none"
                />
              </div>
              <Button type="submit" size="md">
                Go
              </Button>
            </form>

            <nav aria-label="Mobile Navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {navLinks.map((item) => {
                const active =
                  item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-[var(--radius-md)] px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-[var(--brand-secondary)] text-[var(--brand-primary)] font-semibold"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--brand-primary)]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-default)]">
              {!loading && user ? (
                <>
                  <Link href="/student/dashboard" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="navy" className="w-full" leftIcon={<LayoutDashboard className="h-4 w-4" />}>
                      Student Dashboard
                    </Button>
                  </Link>
                  {isAdmin && (
                    <Link href="/admin/dashboard" className="flex-1" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full" leftIcon={<ShieldCheck className="h-4 w-4" />}>
                        Admin Panel
                      </Button>
                    </Link>
                  )}
                  <Button variant="ghost" onClick={handleLogout} leftIcon={<LogOut className="h-4 w-4" />}>
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full" leftIcon={<LogIn className="h-4 w-4" />}>
                      Login
                    </Button>
                  </Link>
                  <Link href="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="primary" className="w-full" leftIcon={<UserPlus className="h-4 w-4" />}>
                      Register
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
