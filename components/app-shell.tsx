"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/obligations", label: "Obligations" },
  { href: "/assets", label: "Assets" },
  { href: "/calendar", label: "Calendar" },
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 flex-col border-r border-slate-200 bg-white md:flex">
          <div className="border-b border-slate-200 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Atoll Admin
            </p>
            <p className="mt-1 truncate text-sm font-bold text-slate-900">
              {workspaceName}
            </p>
            <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600">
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
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-4 text-[11px] text-slate-500">
            Administrative tracker only. Not legal or compliance advice.
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex flex-1 flex-col pb-16 md:pb-0">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:px-8">
            <div className="md:hidden">
              <p className="text-sm font-bold">{workspaceName}</p>
              <p className="text-xs text-slate-500">Atoll Admin</p>
            </div>
            <div className="hidden text-xs text-slate-500 md:block">
              Signed in as <span className="font-medium text-slate-700">{userEmail}</span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/obligations?new=1"
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                + Add Obligation
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Sign out
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-slate-200 bg-white md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 py-2.5 text-center text-[11px] font-medium ${
                active ? "bg-slate-900 text-white" : "text-slate-600"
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