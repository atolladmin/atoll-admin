import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { MarketingHeader } from "@/components/marketing-header";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <MarketingHeader />

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-4">
            <div className="space-y-3 sm:col-span-2">
              <BrandLogo compact />
              <p className="max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                Asset-linked obligation tracking, renewal histories, and scheduled Telegram,
                email, and calendar reminders for marine, hospitality, property, and SME operations.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Product
              </p>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li><Link href="/pricing" className="hover:text-[var(--text-primary)]">Packages &amp; Pricing</Link></li>
                <li><Link href="/about" className="hover:text-[var(--text-primary)]">About Us</Link></li>
                <li><Link href="/faq" className="hover:text-[var(--text-primary)]">FAQ</Link></li>
                <li><Link href="/contact" className="hover:text-[var(--text-primary)]">Contact &amp; Pilot Access</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                Legal &amp; Trust
              </p>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li><Link href="/legal/terms" className="hover:text-[var(--text-primary)]">Terms of Service</Link></li>
                <li><Link href="/legal/privacy" className="hover:text-[var(--text-primary)]">Privacy Policy</Link></li>
                <li><Link href="/legal/dpa" className="hover:text-[var(--text-primary)]">Data Processing Addendum</Link></li>
                <li><Link href="/legal/security" className="hover:text-[var(--text-primary)]">Security &amp; Subprocessors</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-secondary)]">
            <p className="leading-relaxed">
              Administrative Notice: Atoll Admin is an internal record-keeping and reminder aid.
              It does not provide legal, tax, or regulatory compliance advice, and customers remain
              solely responsible for verifying dates and statutory deadlines.
            </p>
            <p className="mt-2.5">
              © 2026 Atoll Admin. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}