// TODO (PRE-LAUNCH): Replace placeholder company story, operating entity, and jurisdiction details before publishing commercially.
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us | Atoll Admin",
  description:
    "Learn about the mission, operating principles, and company background behind Atoll Admin.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-14 sm:px-6">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
          About Us
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Built to bring operational calm to recurring business obligations.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Atoll Admin is an obligation tracking and renewal reminder workspace created for
          marine operators, hospitality businesses, property managers, and asset-heavy teams
          that cannot afford missed licences, lapsed insurance policies, or overlooked contract
          notice windows.
        </p>
      </header>

      {/* Placeholder Section: Company Story */}
      <section
        className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-7"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Our Story</h2>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
            Pre-Launch Draft
          </span>
        </div>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          Across island and regional operations, critical administrative dates often sit inside
          scattered spreadsheets, individual email threads, or physical folders. When staff
          rotate or operations expand across multiple assets, vital renewal windows become easy
          to miss.
        </p>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          Atoll Admin was designed as a focused, lightweight register where every vessel,
          property, or corporate entity has one clear timeline, structured renewal history, and
          automated administrative alerts delivered directly to the channels teams already use.
          Additional founder background and company milestones will be published here ahead of
          general commercial release.
        </p>
      </section>

      {/* Core Operating Principles */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">Operating Principles</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              title: "Focused Utility",
              body: "We build practical obligation tracking, renewal logs, and scheduled reminders without unnecessary enterprise software bloat.",
            },
            {
              title: "Metadata-First Privacy",
              body: "Version 1 focuses on dates, references, and internal file locations so teams can track deadlines without uploading sensitive personal identity documents.",
            },
            {
              title: "Clear Boundaries",
              body: "Software assists administration; it does not replace qualified legal, maritime, or regulatory verification. We state our limits transparently.",
            },
            {
              title: "Full Data Portability",
              body: "Your records remain yours. Export your complete obligations register as an Excel-ready CSV file whenever needed.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
              style={{ boxShadow: "var(--card-shadow)" }}
            >
              <h3 className="text-sm font-bold text-[var(--text-primary)]">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Placeholder Section: Company & Governance Details */}
      <section
        className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-7"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          Company Information
        </h2>
        <dl className="grid gap-4 text-xs sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <dt className="font-semibold text-[var(--text-primary)]">Product Stage</dt>
            <dd className="mt-1 text-[var(--text-secondary)]">
              V1 Early Access Pilot (Free Evaluation)
            </dd>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <dt className="font-semibold text-[var(--text-primary)]">Operating Entity</dt>
            <dd className="mt-1 text-[var(--text-secondary)]">
              To be confirmed prior to commercial launch
            </dd>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <dt className="font-semibold text-[var(--text-primary)]">Primary Focus</dt>
            <dd className="mt-1 text-[var(--text-secondary)]">
              Maldives &amp; international marine, hospitality, and SME operations
            </dd>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <dt className="font-semibold text-[var(--text-primary)]">Inquiries &amp; Support</dt>
            <dd className="mt-1 text-[var(--text-secondary)]">
              Submitted via the{" "}
              <Link href="/contact" className="font-semibold text-[var(--accent-primary)] underline">
                Contact page
              </Link>
            </dd>
          </div>
        </dl>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Interested in testing the V1 Pilot?
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Start a free workspace or get in touch with questions about your operational setup.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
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
      </section>
    </div>
  );
}