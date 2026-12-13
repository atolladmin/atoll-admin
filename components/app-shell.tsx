"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Plus,
  Settings,
  ShieldCheck,
  Upload,
  Users,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AppLegalFooter } from "@/components/app-legal-footer";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/obligations", label: "Obligations", icon: ClipboardCheck },
  { href: "/assets", label: "Assets", icon: Boxes },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
];

const SECONDARY_NAV = [
  { href: "/bulletins", label: "Bulletins", icon: Newspaper },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  workspaceName,
  role,
  userEmail,
  children,
}: {
  workspaceName: string;
  role: string;
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const canManage = role === "owner" || role === "admin";

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] md:flex">
          <div className="border-b border-[var(--border-subtle)] px-5 py-4">
            <Link href="/dashboard" className="inline-flex items-center">
              <BrandLogo compact />
            </Link>
            <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                {workspaceName}
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-[11px] capitalize text-[var(--text-secondary)]">
                  {role} access
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-teal)]" />
              </div>
            </div>
          </div>

          <nav aria-label="Workspace" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
            <div className="space-y-0.5">
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Operations
              </p>
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-subtle)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-[var(--brand-teal)]" : "text-[var(--text-secondary)]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="space-y-0.5">
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Workspace
              </p>
              {SECONDARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-subtle)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-[var(--brand-teal)]" : "text-[var(--text-secondary)]"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="space-y-1 border-t border-[var(--border-subtle)] p-3">
            <Link
              href="/feedback"
              className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Send Feedback</span>
            </Link>
            <p className="px-2.5 pt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
              Administrative aid only. Verify statutory deadlines independently.
            </p>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
          <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 px-4 py-3 backdrop-blur md:px-8">
            <div className="flex min-w-0 items-center gap-2.5 md:hidden">
              <BrandLogo showWordmark={false} compact />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                  {workspaceName}
                </p>
                <p className="text-[11px] capitalize text-[var(--text-secondary)]">{role}</p>
              </div>
            </div>

            <div className="hidden text-xs text-[var(--text-secondary)] md:block">
              Signed in as{" "}
              <span className="font-medium text-[var(--text-primary)]">{userEmail}</span>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              {canManage && (
                <>
                  <Link
                    href="/obligations/import"
                    className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-teal)] sm:inline-flex"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Import CSV</span>
                  </Link>
                  <Link
                    href="/obligations/new"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Add Obligation</span>
                    <span className="sm:hidden">Add</span>
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--brand-teal)] md:inline-flex"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8">
            {children}
            <AppLegalFooter />
          </main>
        </div>
      </div>

      {/* Mobile Slide-Up More Menu */}
      {mobileMoreOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="absolute inset-x-0 bottom-16 rounded-t-2xl border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">{workspaceName}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">{userEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SECONDARY_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMoreOpen(false)}
                    className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <Icon className="h-4 w-4 text-[var(--brand-teal)]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              {canManage && (
                <Link
                  href="/obligations/import"
                  onClick={() => setMobileMoreOpen(false)}
                  className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  <Upload className="h-4 w-4 text-[var(--brand-teal)]" />
                  <span>Import CSV</span>
                </Link>
              )}
              <Link
                href="/feedback"
                onClick={() => setMobileMoreOpen(false)}
                className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <MessageSquare className="h-4 w-4 text-[var(--brand-teal)]" />
                <span>Send Feedback</span>
              </Link>
              <Link
                href="/legal-records"
                onClick={() => setMobileMoreOpen(false)}
                className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <ShieldCheck className="h-4 w-4 text-[var(--brand-teal)]" />
                <span>Legal Record</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation (4 Core Tabs + More) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/95 backdrop-blur md:hidden"
      >
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMoreOpen(false)}
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium ${
                active ? "text-[var(--brand-teal)]" : "text-[var(--text-secondary)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMoreOpen((v) => !v)}
          className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium ${
            mobileMoreOpen ? "text-[var(--brand-teal)]" : "text-[var(--text-secondary)]"
          }`}
        >
          <Menu className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}