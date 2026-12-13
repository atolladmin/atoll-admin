import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export const metadata: Metadata = {
  title: "FAQ | Atoll Admin",
  description:
    "Frequently asked questions about Atoll Admin reminders, security, CSV import/export, and pilot access.",
};

const FAQ_GROUPS = [
  {
    group: "Product & Reminders",
    items: [
      {
        q: "Does Atoll Admin guarantee legal or regulatory compliance?",
        a: "No. Atoll Admin is an administrative organisation and reminder tool. It does not determine which laws or licences apply to your business, and it does not replace independent verification by your team or legal advisers.",
      },
      {
        q: "How are automated reminders and overdue escalations delivered?",
        a: "Our daily scheduled job scans active obligations and sends configured lead-time and overdue escalation alerts over Telegram and email, recording every delivery attempt in the obligation log. Because external messaging and email providers can experience delays or outages, automated alerts should be treated as an administrative aid rather than a sole fail-safe.",
      },
      {
        q: "Can I customize how many days before a deadline I get alerted?",
        a: "Yes. Alongside standard presets (180, 90, 60, 30, 14, 7, 3, 1, and 0 days), you can add any custom whole-number reminder offset and configure custom overdue escalation schedules per obligation.",
      },
      {
        q: "Can I sync deadlines with Google Calendar or Apple Calendar?",
        a: "Yes. Every workspace includes a private .ics calendar subscription URL covering primary due dates and cancellation notice deadlines. Owners and Admins can regenerate the secret link at any time.",
      },
    ],
  },
  {
    group: "Data, Privacy & Portability",
    items: [
      {
        q: "Do I have to upload sensitive documents like passports or contracts?",
        a: "No. Atoll Admin V1 is intentionally metadata-first: you track due dates, reference numbers, renewal amounts, and a folder note or clickable link to where your original document is stored internally (such as Google Drive, SharePoint, or Dropbox).",
      },
      {
        q: "Can I import an existing spreadsheet or export my data later?",
        a: "Yes. Workspace Owners and Admins can import obligations in bulk via our CSV Import Wizard with row-by-row validation, and any signed-in member can export the full Obligations Register to Excel-ready CSV with one click.",
      },
      {
        q: "What cookies does Atoll Admin use?",
        a: "Only strictly necessary authentication and session cookies required to keep you signed in securely. We do not use third-party advertising trackers or marketing cookies.",
      },
    ],
  },
  {
    group: "Pilot & Pricing",
    items: [
      {
        q: "How much does the V1 Pilot cost?",
        a: "The V1 Early Access Pilot is free ($0) with no credit card required. You will never be billed automatically without approving a separate commercial plan once general release pricing is announced.",
      },
      {
        q: "Can I invite my operations team to the same workspace?",
        a: "Yes. Owners and Admins can generate secure invitation links with role-based permissions (Owner, Admin, or read-only Viewer) and assign specific obligations to individual team members.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-14 sm:px-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
          Frequently Asked Questions
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Clear answers, plain boundaries.
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          How Atoll Admin handles reminders, privacy, data portability, and pilot access.
        </p>
      </header>

      <div className="space-y-8">
        {FAQ_GROUPS.map((section) => (
          <section key={section.group} className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {section.group}
            </h2>
            <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              {section.items.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-elevated)]/60">
                    <span>{item.q}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 group-open:rotate-180" />
                  </summary>
                  <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-5 py-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
        <div>
          <p className="text-sm font-bold text-[var(--text-primary)]">Still have a question?</p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Reach out directly or review our full Trust &amp; Legal documentation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/legal"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-teal)]"
          >
            Trust &amp; Legal Hub
          </Link>
          <Link
            href="/contact"
            className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}