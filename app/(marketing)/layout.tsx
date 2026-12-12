import type { ReactNode } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-base font-bold tracking-tight">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-xs font-extrabold text-white">
              AA
            </span>
            <span>Atoll Admin</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[var(--text-secondary)] md:flex">
            <Link href="/pricing" className="transition hover:text-[var(--text-primary)]">
              Pricing
            </Link>
            <Link href="/about" className="transition hover:text-[var(--text-primary)]">
              About Us
            </Link>
            <Link href="/faq" className="transition hover:text-[var(--text-primary)]">
              FAQ
            </Link>
            <Link href="/contact" className="transition hover:text-[var(--text-primary)]">
              Contact
            </Link>
            <Link href="/legal" className="transition hover:text-[var(--text-primary)]">
              Trust &amp; Legal
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/auth/login"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-secondary)]"
            >
              Sign in
            </Link>
            <Link
              href="/auth/sign-up"
              className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Start Free Pilot
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="space-y-2.5">
              <p className="text-sm font-bold text-[var(--text-primary)]">Atoll Admin</p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Asset-linked obligation tracking, renewal logs, and automated Telegram, email,
                and calendar reminders for operations teams.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Product
              </p>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                <li><Link href="/pricing" className="hover:text-[var(--text-primary)]">Packages &amp; Pricing</Link></li>
                <li><Link href="/about" className="hover:text-[var(--text-primary)]">About Us</Link></li>
                <li><Link href="/faq" className="hover:text-[var(--text-primary)]">FAQ</Link></li>
                <li><Link href="/contact" className="hover:text-[var(--text-primary)]">Contact &amp; Pilot Access</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Legal &amp; Trust
              </p>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                <li><Link href="/legal/terms" className="hover:text-[var(--text-primary)]">Terms of Service</Link></li>
                <li><Link href="/legal/privacy" className="hover:text-[var(--text-primary)]">Privacy Policy</Link></li>
                <li><Link href="/legal/dpa" className="hover:text-[var(--text-primary)]">Data Processing Addendum</Link></li>
                <li><Link href="/legal/security" className="hover:text-[var(--text-primary)]">Security &amp; Subprocessors</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-secondary)]">
            <p>
              Administrative Notice: Atoll Admin is an internal record-keeping and reminder aid.
              It does not provide legal, tax, or regulatory compliance advice, and customers remain
              solely responsible for verifying dates and statutory deadlines.
            </p>
            <p className="mt-2">
              © 2026 Atoll Admin. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}