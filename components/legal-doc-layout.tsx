import type { ReactNode } from "react";
import Link from "next/link";

const LEGAL_NAV = [
  { href: "/legal", label: "Overview" },
  { href: "/legal/terms", label: "Terms of Service" },
  { href: "/legal/privacy", label: "Privacy Policy" },
  { href: "/legal/dpa", label: "Data Processing Addendum" },
  { href: "/legal/security", label: "Security & Subprocessors" },
];

export function LegalDocLayout({
  activePath,
  children,
}: {
  activePath: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Legal &amp; Trust Hub
            </p>
            <nav aria-label="Legal documents" className="flex flex-wrap gap-1.5 lg:flex-col">
              {LEGAL_NAV.map((item) => {
                const active = item.href === activePath;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                      active
                        ? "bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)] ring-1 ring-[var(--border-subtle)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}