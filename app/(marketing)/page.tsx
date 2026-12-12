import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Atoll Admin - Asset & Obligation Tracking for Operations Teams",
  description:
    "Track licences, insurance renewals, contracts, and notice windows in one structured register with automated Telegram, email, and calendar alerts.",
};

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section
        className="border-b border-[var(--border-subtle)] px-4 py-16 sm:px-6 sm:py-24"
        style={{ backgroundImage: "var(--hero-glow)" }}
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="inline-block rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-1 text-xs font-semibold text-[var(--accent-secondary)]">
            Early Access Pilot • Built for Marine, Hospitality &amp; Multi-Asset SMEs
          </p>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Every licence, contract, and renewal deadline in one calm register.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Replace fragile spreadsheets and forgotten calendar notes. Atoll Admin links recurring
            obligations to specific vessels, properties, or company entities and delivers daily
            administrative reminders over Telegram, email, and live calendar feeds.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/auth/sign-up"
              className="rounded-lg bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Start Free Pilot
            </Link>
            <Link
              href="/pricing"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-secondary)]"
            >
              View Packages
            </Link>
          </div>

          <p className="mt-4 text-xs text-[var(--text-secondary)]">
            No credit card required during pilot • Export your full register to CSV at any time
          </p>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Designed for real operational handovers
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Keep key dates, reference numbers, renewal cycles, and assigned owners structured
            without storing unnecessary sensitive files.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Asset-Linked Obligations",
              body: "Organize obligations under vessels, guesthouses, vehicles, or company-wide administration. Track primary due dates alongside separate cancellation notice deadlines.",
            },
            {
              title: "Telegram, Email & .ics Sync",
              body: "Receive scheduled daily checks via Telegram and email, plus subscribe to a private read-only .ics feed in Google Calendar, Apple Calendar, or Outlook.",
            },
            {
              title: "Roles, Audit History & CSV",
              body: "Assign Owners, Admins, and Viewers via secure invite links, log completed renewal cycles, and export your full obligations register to Excel-ready CSV.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6"
              style={{ boxShadow: "var(--card-shadow)" }}
            >
              <h3 className="text-base font-bold text-[var(--text-primary)]">{card.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {card.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">
            Up and running in under 10 minutes
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Add your assets & obligations",
                body: "Record due dates, notice windows, counterparties, and links to where your original files live.",
              },
              {
                step: "02",
                title: "Connect Telegram & calendar",
                body: "Link your Telegram account in two clicks and copy your private .ics calendar subscription URL.",
              },
              {
                step: "03",
                title: "Renew & log each cycle",
                body: "When a renewal clears, record the new expiry date once - preserving your audit history automatically.",
              },
            ].map((item) => (
              <div key={item.step} className="space-y-2">
                <span className="text-xs font-extrabold tracking-widest text-[var(--accent-secondary)]">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-bold text-[var(--text-primary)]">{item.title}</h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Transparency */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div
          className="flex flex-col justify-between gap-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 md:flex-row md:items-center"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
              Transparent by Design
            </p>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Clear boundaries, honest security, full data portability.
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Atoll Admin is an administrative aid - not legal counsel. Review our plain-English
              Terms, Privacy Policy, Data Processing Addendum, and exact Subprocessor list before
              creating an account.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/legal/security"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
            >
              Security &amp; Subprocessors
            </Link>
            <Link
              href="/contact"
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90"
            >
              Talk to Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}