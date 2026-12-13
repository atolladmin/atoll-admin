import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocLayout } from "@/components/legal-doc-layout";

export const metadata: Metadata = {
  title: "Terms of Service | Atoll Admin",
  description: "Master Terms of Service and Product Disclaimers for Atoll Admin.",
};

export default function TermsPage() {
  return (
    <LegalDocLayout activePath="/legal/terms">
      <article className="max-w-3xl space-y-7 text-sm leading-relaxed text-[var(--text-secondary)]">
        <header className="border-b border-[var(--border-subtle)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
            Version 1.0 • Effective December 2026 (Pilot / V1 Release)
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs">
            Operator Notice: Before accepting paid subscriptions, the designated operating corporate
            entity and governing jurisdiction will be inserted here and notified to active accounts.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            1. Agreement &amp; Authority
          </h2>
          <p>
            By accessing the Atoll Admin website or creating an Atoll Admin workspace (&ldquo;Service&rdquo;),
            you agree to these Terms of Service (&ldquo;Terms&rdquo;). If you register on behalf of
            a company or organisation (&ldquo;Customer&rdquo;), you confirm that you have authority
            to bind that organisation to these Terms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            2. Scope of Service &amp; Pilot Access
          </h2>
          <p>
            Atoll Admin provides workspace software for recording operational assets, renewal dates,
            notice windows, renewal history, and configured administrative reminders. During the V1
            Early Access Pilot, access is provided free of charge on an &ldquo;as-is&rdquo; and
            &ldquo;as-available&rdquo; basis without any uptime SLA or paid support commitment. No
            subscription charges apply unless you separately opt into a paid commercial plan.
          </p>
        </section>

        <section className="space-y-2.5 rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] p-5 text-[var(--warn-text)]">
          <h2 className="text-base font-bold">
            3. Essential Product &amp; Administrative Disclaimers
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed">
            <li>
              <strong>Administrative Aid Only:</strong> Atoll Admin is an organisational tracking
              tool. It does not independently determine what licences, permits, tax filings,
              insurance policies, or legal requirements apply to your business.
            </li>
            <li>
              <strong>No Legal, Tax, or Regulatory Advice:</strong> Nothing in the Service,
              website, templates, or notifications constitutes legal, regulatory, financial, or
              professional advice.
            </li>
            <li>
              <strong>Customer Verification Responsibility:</strong> You are solely responsible for
              verifying the accuracy of every date, notice deadline, recipient, and renewal record
              entered into your workspace.
            </li>
            <li>
              <strong>No Guarantee of Reminder Delivery:</strong> Automated reminders (including
              email, Telegram, and .ics calendar feeds) depend on third-party infrastructure, spam
              filters, bot permissions, and network availability. We do not guarantee that any alert
              will be sent, delivered, received, or acted upon in time to prevent a missed deadline.
            </li>
            <li>
              <strong>Industry Templates:</strong> Any pre-filled categories or example templates
              are starting administrative aids only, not definitive statutory compliance checklists.
            </li>
            <li>
              <strong>Official Bulletins Watchlist (Beta):</strong> Any automated checks of external
              government or regulatory portals are provided strictly on a best-effort informational
              basis. Portal outages, format changes, or language differences may delay or omit
              publications. You remain solely responsible for monitoring official regulatory
              channels directly.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            4. Customer Data &amp; Acceptable Use
          </h2>
          <p>
            You retain full ownership of all workspace records you enter (&ldquo;Customer Data&rdquo;).
            You grant Atoll Admin a limited, non-exclusive licence to host, process, and transmit
            Customer Data solely to operate and maintain the Service. You agree not to misuse the
            Service, attempt unauthorised access, scrape data, upload unlawful material, or enter
            unnecessary sensitive personal information where not required for administrative
            tracking.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            5. Data Portability, Suspension &amp; Termination
          </h2>
          <p>
            You may export your Obligations Register to CSV at any time while your workspace is
            active. We may suspend or terminate access for material breach, security risk, abuse, or
            upon discontinuing the free pilot with reasonable notice where practicable. Upon account
            deletion, Customer Data is removed from active production tables in accordance with our{" "}
            <Link href="/legal/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            6. Privacy &amp; Data Processing
          </h2>
          <p>
            Our collection of account data is described in our{" "}
            <Link href="/legal/privacy" className="underline">
              Privacy Policy
            </Link>
            . Where Customer Data includes personal information processed on your behalf, our{" "}
            <Link href="/legal/dpa" className="underline">
              Data Processing Addendum
            </Link>{" "}
            applies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            7. Disclaimer of Warranties &amp; Limitation of Liability
          </h2>
          <p>
            To the maximum extent permitted by applicable law, the Service is provided &ldquo;AS
            IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; without warranties of any kind, whether
            express, implied, or statutory, including implied warranties of merchantability, fitness
            for a particular purpose, accuracy, or uninterrupted availability.
          </p>
          <p>
            To the maximum extent permitted by applicable law, Atoll Admin shall not be liable for
            any indirect, incidental, special, consequential, or punitive damages, including lost
            profits, business interruption, regulatory fines, statutory penalties, lapsed permits,
            or lapsed insurance coverage, even if advised of the possibility of such losses. Our
            total aggregate liability arising out of or relating to the Service shall not exceed the
            total fees paid by you to Atoll Admin in the twelve (12) months immediately preceding
            the event giving rise to the claim (or USD $50 during free pilot usage, unless a higher
            minimum is required by non-excludable law). Nothing in these Terms excludes liability
            that cannot legally be excluded.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            8. Indemnification &amp; Amendments
          </h2>
          <p>
            You agree to indemnify and hold harmless Atoll Admin from third-party claims arising
            from your unlawful use of the Service or Customer Data uploaded without lawful
            authority. We may update these Terms by posting a new version with an updated effective
            date; continued use after notice of material changes constitutes acceptance.
          </p>
        </section>
      </article>
    </LegalDocLayout>
  );
}