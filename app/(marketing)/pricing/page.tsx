import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing & Packages | Atoll Admin",
  description:
    "Free early-access pilot and planned commercial packages for Atoll Admin obligation tracking.",
};

const TIERS = [
  {
    name: "Early Access Pilot",
    price: "$0",
    cadence: "during V1 pilot",
    badge: "Available Now",
    description:
      "Run Atoll Admin on your real operational schedule with zero billing commitment.",
    features: [
      "1 company workspace",
      "Unlimited assets & obligation records",
      "Daily automated Telegram & email alerts",
      "Monthly calendar & private .ics subscription feed",
      "Owner, Admin & Viewer role invitations",
      "One-click Excel-ready CSV export",
    ],
    ctaLabel: "Start Free Pilot",
    ctaHref: "/auth/sign-up",
    highlighted: true,
  },
  {
    name: "Operations",
    price: "TBA",
    cadence: "confirmed prior to release",
    badge: "Commercial Tier",
    description:
      "Built for active marine, hospitality, and property teams needing branded email delivery, file attachments, and onboarding support.",
    features: [
      "Everything in Pilot",
      "Custom verified email domain delivery",
      "Optional encrypted document attachments (V1.1)",
      "Priority onboarding & register setup",
      "Automated daily backup retention",
    ],
    ctaLabel: "Request Early Access",
    ctaHref: "/contact",
    highlighted: false,
  },
  {
    name: "Multi-Entity Group",
    price: "Custom",
    cadence: "annual invoicing",
    badge: "On Request",
    description:
      "For holding companies, management firms, and corporate groups overseeing multiple separate entities.",
    features: [
      "Multiple isolated company workspaces",
      "Centralized workspace switching (V1.1)",
      "Executed Data Processing Addendum (DPA)",
      "Guided migration from existing spreadsheets",
    ],
    ctaLabel: "Contact Us",
    ctaHref: "/contact",
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)]">
          Straightforward Packages
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Start free during our V1 Pilot. No payment card is collected today, and you will never
          be billed automatically without approving a separate commercial plan.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`flex flex-col justify-between rounded-2xl border p-6 ${
              tier.highlighted
                ? "border-[var(--accent-primary)] bg-[var(--bg-secondary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
            }`}
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[var(--text-primary)]">{tier.name}</h2>
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-secondary)]">
                  {tier.badge}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-[var(--text-primary)]">
                  {tier.price}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">{tier.cadence}</span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {tier.description}
              </p>

              <ul className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-primary)]">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <span className="font-bold text-[var(--accent-primary)]">•</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={tier.ctaHref}
              className={`mt-6 block rounded-lg px-4 py-2.5 text-center text-xs font-semibold transition ${
                tier.highlighted
                  ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)] hover:opacity-90"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
              }`}
            >
              {tier.ctaLabel}
            </Link>
          </div>
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-[var(--text-secondary)]">
        Commercial package pricing will be published prior to general release. Read our{" "}
        <Link href="/legal/terms" className="underline hover:text-[var(--text-primary)]">
          Terms of Service
        </Link>{" "}
        for full pilot terms and limitations.
      </p>
    </div>
  );
}
