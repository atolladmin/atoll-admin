import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  Check,
  FileSpreadsheet,
  Link2,
  ShieldCheck,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Atoll Admin | Asset & Obligation Tracking for Operations Teams",
  description:
    "Track asset-linked licences, insurance renewals, contracts, and notice windows in one structured register with automated Telegram, email, and calendar alerts.",
};

const DEMO_ROWS = [
  {
    title: "Vessel Safety & Seaworthiness Certificate",
    category: "Vessel Safety & Certs",
    asset: "MV Coral Horizon",
    dueDate: "18 Dec 2026",
    notice: null,
    status: "Due in 5d",
    tone: "danger" as const,
  },
  {
    title: "Commercial Hull & P&I Insurance Policy",
    category: "Insurance",
    asset: "MV Coral Horizon",
    dueDate: "15 Jan 2027",
    notice: "Notice: 31 Dec 2026",
    status: "Due in 33d",
    tone: "warn" as const,
  },
  {
    title: "Guesthouse Operating Licence Renewal",
    category: "Operating Licence",
    asset: "Kudahuvadhoo Lodge",
    dueDate: "28 Feb 2027",
    notice: null,
    status: "On Track (77d)",
    tone: "ok" as const,
  },
  {
    title: "Harbor Slip Mooring Lease Agreement",
    category: "Leases & Contracts",
    asset: "Company-Wide",
    dueDate: "30 Apr 2027",
    notice: "Notice: 01 Mar 2027",
    status: "On Track (138d)",
    tone: "ok" as const,
  },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero + Realistic Product Preview */}
      <section
        className="border-b border-[var(--border-subtle)] px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20"
        style={{ backgroundImage: "var(--hero-glow)" }}
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-teal)]" />
              <span>Early Access Pilot for Marine, Hospitality &amp; Multi-Asset Teams</span>
            </p>

            <h1 className="mt-6 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.1]">
              Every licence, contract, and renewal deadline in one calm register.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Replace fragile spreadsheets and scattered inbox reminders. Link recurring obligations
              to specific vessels, properties, or company entities, schedule custom lead-time
              alerts over Telegram and email, and sync live deadlines to your calendar.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                <span>Start Free Pilot</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-teal)]"
              >
                View Packages
              </Link>
            </div>

            <p className="mt-4 text-xs text-[var(--text-secondary)]">
              No credit card required during pilot • Import existing spreadsheets via CSV • Export anytime
            </p>
          </div>

          {/* Product Interface Preview (Explicitly Labeled as Illustrative Demonstration Data) */}
          <div
            className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--brand-teal)]" />
                <span>Obligations Register Preview</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                <span>Telegram + Email Active</span>
                <span>•</span>
                <span>.ics Calendar Synced</span>
                <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 font-medium text-[var(--text-primary)]">
                  Illustrative Demo Data
                </span>
              </div>
            </div>

            {/* Summary Metrics Row */}
            <div className="grid grid-cols-2 divide-x divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] sm:grid-cols-4 sm:divide-y-0">
              {[
                { label: "Active Obligations", value: "24", accent: "text-[var(--text-primary)]" },
                { label: "Due Within 30 Days", value: "3", accent: "text-[var(--warn-text)]" },
                { label: "Overdue", value: "0", accent: "text-[var(--ok-text)]" },
                { label: "Tracked Assets", value: "6", accent: "text-[var(--text-primary)]" },
              ].map((stat) => (
                <div key={stat.label} className="px-4 py-3.5">
                  <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                    {stat.label}
                  </p>
                  <p className={`mt-1 text-xl font-bold tabular-nums ${stat.accent}`}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Sample Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-4 py-2.5">Obligation</th>
                    <th className="px-4 py-2.5">Asset</th>
                    <th className="px-4 py-2.5">Primary Due Date</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-primary)]">
                  {DEMO_ROWS.map((row) => {
                    const pill =
                      row.tone === "danger"
                        ? "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
                        : row.tone === "warn"
                        ? "border-[var(--warn-border)] bg-[var(--warn-bg)] text-[var(--warn-text)]"
                        : "border-[var(--ok-border)] bg-[var(--ok-bg)] text-[var(--ok-text)]";

                    return (
                      <tr key={row.title}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[var(--text-primary)]">{row.title}</p>
                          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                            {row.category}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-[var(--text-secondary)]">{row.asset}</td>
                        <td className="px-4 py-3 tabular-nums text-[var(--text-primary)]">
                          <div className="font-medium">{row.dueDate}</div>
                          {row.notice && (
                            <div className="mt-0.5 text-[11px] text-[var(--warn-text)]">
                              {row.notice}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span
                            className={`inline-block whitespace-nowrap rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${pill}`}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Split Editorial Capability Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
              Built for Real Handovers
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Operational structure without enterprise bloat.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              When key expiry dates live inside one manager&apos;s inbox, staff handovers become
              risky. Atoll Admin organizes every obligation under its exact vessel, property, or
              corporate entity with clear ownership and complete renewal history.
            </p>
            <ul className="space-y-2.5 pt-2 text-xs text-[var(--text-primary)]">
              {[
                "Track primary expiry dates alongside separate cancellation notice windows",
                "Set custom lead-time days (e.g. 120, 45, 14, 0) plus overdue escalation schedules",
                "Receive monthly executive digests summarizing overdue and 30-day items",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-teal)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                icon: BellRing,
                title: "Telegram, Email & Escalation",
                body: "Daily automated sweeps deliver deep-linked alerts straight to the assigned owner, and escalate overdue items to workspace admins until resolved.",
              },
              {
                icon: CalendarDays,
                title: "Live .ics Calendar Sync",
                body: "Subscribe once via a private, rotatable .ics feed so due dates and notice windows stay visible inside Google Calendar, Apple Calendar, or Outlook.",
              },
              {
                icon: FileSpreadsheet,
                title: "CSV Import & One-Click Export",
                body: "Migrate from existing spreadsheets with row-by-row validation preview, and export your full obligations register to Excel-ready CSV whenever needed.",
              },
              {
                icon: Users,
                title: "Roles & Renewal Audit Trail",
                body: "Invite Owners, Admins, and Viewers securely. Completing a renewal advances the active schedule while preserving prior cycles automatically.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
                  style={{ boxShadow: "var(--card-shadow)" }}
                >
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--brand-teal)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Horizontal Process Strip */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
              Workflow
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              From spreadsheet to live alerts in minutes
            </h2>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Import or enter obligations",
                body: "Upload your existing CSV register or add vessels, properties, due dates, notice windows, and links to where original documents live.",
              },
              {
                step: "02",
                title: "Connect Telegram & Calendar",
                body: "Link your Telegram account in two clicks, configure email alerts, and paste your private .ics URL into your team calendar.",
              },
              {
                step: "03",
                title: "Renew and archive each cycle",
                body: "Log completed renewals directly from a mobile alert link. Atoll Admin archives the finished cycle and starts the next countdown.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="border-t-2 border-[var(--brand-teal)] pt-4"
              >
                <span className="font-mono text-xs font-bold tracking-widest text-[var(--accent-secondary)]">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-bold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Metadata-First Privacy & Trust Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          <div
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-7"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <div className="space-y-3">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--brand-teal)]">
                <Link2 className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Metadata-first by design
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                In V1, Atoll Admin tracks dates, references, renewal histories, and clickable links
                to your existing Google Drive, SharePoint, or Dropbox folders rather than forcing
                you to upload sensitive passports or full contracts into another vault.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-[var(--border-subtle)]">
              <Link
                href="/legal/privacy"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-secondary)] hover:underline"
              >
                <span>Read our Privacy Policy</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-7"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <div className="space-y-3">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--brand-teal)]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Clear legal boundaries &amp; zero lock-in
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Atoll Admin is an administrative aid, not legal or regulatory counsel. Review our
                plain-English Terms, Data Processing Addendum, and exact Subprocessor register
                before signing up, and export your register to CSV at any time.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-4">
              <Link
                href="/legal/security"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-teal)]"
              >
                Security &amp; Subprocessors
              </Link>
              <Link
                href="/auth/sign-up"
                className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                Start Free Pilot
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}