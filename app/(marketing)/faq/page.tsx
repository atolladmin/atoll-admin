import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FAQ — Atoll Admin",
  description:
    "Frequently asked questions about Atoll Admin reminders, security, data export, and pilot access.",
};

const FAQS = [
  {
    q: "Does Atoll Admin guarantee legal or regulatory compliance?",
    a: "No. Atoll Admin is an administrative organisation and reminder tool. It does not determine which laws or licences apply to your business, and it does not replace independent verification by your team or legal advisers.",
  },
  {
    q: "How are automated reminders delivered?",
    a: "Our daily scheduled job scans active obligations and sends configured alerts over Telegram and email, while recording every delivery attempt in the obligation log. Because external messaging and email providers can experience delays or outages, automated alerts should be treated as an administrative aid rather than a sole fail-safe.",
  },
  {
    q: "Do I have to upload sensitive documents like passports or contracts?",
    a: "No. Atoll Admin V1 is intentionally metadata-first: you track due dates, reference numbers, renewal amounts, and a plain text note or link indicating where your original document is stored internally.",
  },
  {
    q: "Can I sync deadlines with Google Calendar or Apple Calendar?",
    a: "Yes. Every workspace includes a private .ics calendar subscription URL covering primary due dates and cancellation notice deadlines. Owners and Admins can regenerate the secret link at any time.",
  },
  {
    q: "Can I export my data if I stop using Atoll Admin?",
    a: "Yes. Signed-in workspace members can download their full Obligations Register as an Excel-ready CSV file at any time with one click.",
  },
  {
    q: "What cookies does Atoll Admin use?",
    a: "Only strictly necessary authentication and session cookies required to keep you signed in securely. We do not use third-party advertising trackers or marketing cookies.",
  },
  {
    q: "How much does the Pilot cost?",
    a: "The V1 Early Access Pilot is free ($0) with no credit card required. If you later opt into a paid commercial tier once launched, pricing and billing terms will be presented clearly beforehand.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-14 sm:px-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)]">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Clear answers on how Atoll Admin operates, what it does, and what it does not do.
        </p>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div
            key={item.q}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <h2 className="text-sm font-bold text-[var(--text-primary)]">{item.q}</h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{item.a}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-[var(--text-secondary)]">
        Still have a question?{" "}
        <Link href="/contact" className="font-semibold text-[var(--accent-primary)] underline">
          Send us a message
        </Link>{" "}
        or review our{" "}
        <Link href="/legal" className="font-semibold text-[var(--accent-primary)] underline">
          Trust &amp; Legal Hub
        </Link>
        .
      </p>
    </div>
  );
}