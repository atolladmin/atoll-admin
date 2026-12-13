import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocLayout } from "@/components/legal-doc-layout";

export const metadata: Metadata = {
  title: "Privacy Policy | Atoll Admin",
  description: "How Atoll Admin collects, uses, and protects personal information.",
};

export default function PrivacyPage() {
  return (
    <LegalDocLayout activePath="/legal/privacy">
      <article className="max-w-3xl space-y-7 text-sm leading-relaxed text-[var(--text-secondary)]">
        <header className="border-b border-[var(--border-subtle)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
            Version 1.0 • Effective December 2026
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Privacy Policy
          </h1>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            1. Controller vs. Processor Roles
          </h2>
          <p>
            <strong>Account &amp; Website Data (Controller):</strong> We determine the purposes and
            means of processing account registration details (name, email address, authentication
            records, notification settings, and contact form inquiries).
          </p>
          <p>
            <strong>Workspace Obligation Records (Processor):</strong> Where a business customer
            enters personal data relating to its own staff, contractors, or suppliers (such as a
            responsible person&apos;s name or permit expiry date), the customer acts as Data
            Controller and Atoll Admin processes that data solely on the customer&apos;s
            instructions under our{" "}
            <Link href="/legal/dpa" className="underline">
              Data Processing Addendum
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            2. Information We Collect
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed">
            <li>
              <strong>Account Data:</strong> Email address, display name, workspace role, and
              authentication credentials managed via Supabase Auth.
            </li>
            <li>
              <strong>Notification Preferences:</strong> Email opt-in status and, if you choose to
              link Telegram, your Telegram Chat ID and optional username.
            </li>
            <li>
              <strong>Contact Inquiries:</strong> Name, email, optional organisation name, and
              message submitted through our Contact page.
            </li>
            <li>
              <strong>Operational Logs:</strong> Basic server request logs and reminder delivery
              logs (status and timestamp) required to prevent duplicate alerts and troubleshoot
              errors.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            3. Data Minimisation Notice
          </h2>
          <p>
            Atoll Admin V1 is designed around operational metadata (titles, dates, reference
            numbers, and internal file locations). Customers are strongly encouraged not to enter
            unnecessary sensitive personal data (such as full passport numbers, health records, or
            financial account credentials) into free-text fields.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">4. Cookies</h2>
          <p>
            We use strictly necessary authentication and session cookies required for secure login
            and workspace routing. We do not deploy third-party advertising pixels, behavioural
            tracking cookies, or cross-site ad networks.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            5. Subprocessors &amp; International Transfers
          </h2>
          <p>
            We rely on cloud infrastructure providers, specifically Vercel (application hosting),
            Supabase (database and authentication), Resend (transactional email), and Telegram (only
            if you connect Telegram notifications). Data may be processed in jurisdictions where
            these providers operate. We monitor evolving data-protection laws across our operating
            jurisdictions, including the Maldives Data Protection Act 2017 and pending Maldivian
            legislative reforms, alongside international standards such as UK/EU GDPR principles.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            6. Retention, Export &amp; Your Rights
          </h2>
          <p>
            We retain account and workspace data while your account remains active. You may export
            your Obligations Register as CSV at any time, disconnect Telegram from Settings at any
            time, or request access, correction, or deletion of your account data via our{" "}
            <Link href="/contact" className="underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </article>
    </LegalDocLayout>
  );
}