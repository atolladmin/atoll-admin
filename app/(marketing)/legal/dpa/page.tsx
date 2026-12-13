import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocLayout } from "@/components/legal-doc-layout";

export const metadata: Metadata = {
  title: "Data Processing Addendum (DPA) | Atoll Admin",
  description: "Controller-processor data processing terms, Subprocessor list, and security measures.",
};

export default function DpaPage() {
  return (
    <LegalDocLayout activePath="/legal/dpa">
      <article className="max-w-3xl space-y-7 text-sm leading-relaxed text-[var(--text-secondary)]">
        <header className="border-b border-[var(--border-subtle)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
            Version 1.0 • Effective December 2026
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Data Processing Addendum (DPA)
          </h1>
          <p className="mt-2 text-xs">
            This DPA forms part of the{" "}
            <Link href="/legal/terms" className="underline">
              Terms of Service
            </Link>{" "}
            where Atoll Admin processes Personal Data contained within Customer Data on behalf of a
            Customer acting as Data Controller.
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            1. Roles &amp; Documented Instructions
          </h2>
          <p>
            Customer is the Controller and Atoll Admin is the Processor with respect to Personal
            Data entered into a Customer workspace. Atoll Admin shall process such Personal Data
            solely in accordance with Customer&apos;s documented instructions, specifically to host
            the workspace, manage user permissions, generate calendar feeds, and deliver configured
            alerts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            2. Confidentiality, Security &amp; Breach Cooperation
          </h2>
          <p>
            Atoll Admin ensures that personnel authorised to access production infrastructure are
            bound by confidentiality obligations and maintains the technical and organisational
            safeguards listed in Annex C. Upon becoming aware of a confirmed Personal Data breach
            affecting Customer Data, Atoll Admin will notify Customer without undue delay and
            provide reasonable information available to assist Customer&apos;s regulatory
            assessment.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            3. Subprocessors, Data Subject Rights &amp; Deletion
          </h2>
          <p>
            Customer grants general authorisation for the subprocessors listed in Annex B. Atoll
            Admin will assist Customer, where technically feasible, in responding to data subject
            requests. Customer may export workspace data via CSV prior to termination; upon
            confirmed workspace deletion request, Atoll Admin deletes Customer Data from active
            production tables unless retention is required by applicable law.
          </p>
        </section>

        <section className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Annex A - Processing Details
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-xs">
            <li>
              <strong>Subject Matter &amp; Duration:</strong> Hosting and automated deadline
              reminders for the duration of the active workspace.
            </li>
            <li>
              <strong>Categories of Data Subjects:</strong> Customer employees, managers, directors,
              and counterparty contacts voluntarily entered by Customer.
            </li>
            <li>
              <strong>Categories of Personal Data:</strong> Names, work email addresses, roles, and
              operational obligation metadata (no special-category data intended).
            </li>
          </ul>
        </section>

        <section className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Annex B - Authorised Subprocessors
          </h2>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-primary)]">
                  <th className="py-2 pr-4 font-semibold">Provider</th>
                  <th className="py-2 pr-4 font-semibold">Purpose</th>
                  <th className="py-2 font-semibold">Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-primary)]">Vercel Inc.</td>
                  <td className="py-2.5 pr-4">
                    Web hosting, serverless compute &amp; scheduled Cron execution
                  </td>
                  <td className="py-2.5">All workspaces</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-primary)]">
                    Supabase Inc.
                  </td>
                  <td className="py-2.5 pr-4">
                    Managed PostgreSQL database &amp; user authentication
                  </td>
                  <td className="py-2.5">All workspaces</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-primary)]">Resend</td>
                  <td className="py-2.5 pr-4">
                    Transactional reminder and invitation email delivery
                  </td>
                  <td className="py-2.5">When email enabled</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-primary)]">
                    Telegram Messenger
                  </td>
                  <td className="py-2.5 pr-4">Optional bot notification delivery</td>
                  <td className="py-2.5">Only when user links Telegram</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Annex C - Technical &amp; Organisational Measures
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-xs">
            <li>
              HTTPS/TLS encryption for all data in transit between browser, Vercel, Supabase, and
              notification APIs.
            </li>
            <li>Managed database encryption at rest via Supabase infrastructure.</li>
            <li>
              PostgreSQL Row Level Security (RLS) separating tenant workspaces and role permissions
              (Owner, Admin, Viewer).
            </li>
            <li>
              Secret-token authentication on automated Cron and Telegram webhook endpoints, plus
              rotatable private .ics feed tokens.
            </li>
            <li>Metadata-only V1 architecture minimizing exposure of sensitive identity files.</li>
          </ul>
        </section>
      </article>
    </LegalDocLayout>
  );
}