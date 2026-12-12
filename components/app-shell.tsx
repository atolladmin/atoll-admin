"use client";

import { AppLegalFooter } from "@/components/app-legal-footer";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/obligations", label: "Obligations" },
  { href: "/assets", label: "Assets" },
  { href: "/calendar", label: "Calendar" },
  { href: "/bulletins", label: "Bulletins" },
  { href: "/team", label: "Team" },
  { href: "/settings", label: "Settings" },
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

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] md:flex">
          <div className="border-b border-[var(--border-subtle)] px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
              Atoll Admin
            </p>
            <p className="mt-1 truncate text-sm font-bold text-[var(--text-primary)]">
              {workspaceName}
            </p>
            <span className="mt-1.5 inline-block rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-medium capitalize text-[var(--text-secondary)]">
              {role}
            </span>
          </div>

          <nav className="flex-1 space-y-1 p-3">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--accent-primary)] text-white"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-[var(--border-subtle)] p-4 text-[11px] text-[var(--text-secondary)]">
            Administrative tracker only. Not legal or compliance advice.
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex flex-1 flex-col pb-16 md:pb-0">
          <header className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-3 md:px-8">
            <div className="md:hidden">
              <p className="text-sm font-bold text-[var(--text-primary)]">{workspaceName}</p>
              <p className="text-xs text-[var(--accent-secondary)]">Atoll Admin</p>
            </div>
            <div className="hidden text-xs text-[var(--text-secondary)] md:block">
              Signed in as <span className="font-medium text-[var(--text-primary)]">{userEmail}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <ThemeToggle />
              <Link
                href="/obligations/new"
                className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
              >
                + Add Obligation
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-secondary)]"
              >
                Sign out
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8">
            {children}
          <AppLegalFooter />
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 py-2.5 text-center text-[11px] font-medium ${
                active ? "bg-[var(--accent-primary)] text-white" : "text-[var(--text-secondary)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}