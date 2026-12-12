import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About — Atoll Admin",
  description:
    "Why Atoll Admin exists and our practical principles around operational clarity and data minimisation.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-14 sm:px-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
          About Atoll Admin
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-[var(--text-primary)]">
          Built to stop critical renewals from falling through spreadsheet cracks.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          Running vessels, hospitality properties, leased premises, or regulated SMEs means
          juggling dozens of independent expiry dates—from operating licences and insurance
          policies to inspection certificates and contract notice periods. Too often, those dates
          live inside one manager&apos;s inbox or an outdated Excel sheet.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            title: "Focused, Not Bloated",
            body: "We focus strictly on structured obligation tracking, renewal history, and timely reminders rather than complex enterprise ERP bloat.",
          },
          {
            title: "Metadata-First Privacy",
            body: "In V1, you only enter the dates, references, and document locations you need—avoiding unnecessary storage of sensitive personal identity files.",
          },
          {
            title: "Honest Boundaries",
            body: "Software assists your team; it does not replace qualified legal, maritime, or regulatory verification. We state our limits plainly.",
          },
          {
            title: "Zero Lock-In",
            body: "Your register belongs to your business. Export every asset, due date, and cycle record to CSV whenever you need it.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <h2 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {item.body}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)]">Want to try the Pilot?</h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Create a workspace in minutes or send us a message about your operational setup.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/auth/sign-up"
            className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            Start Free Pilot
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}