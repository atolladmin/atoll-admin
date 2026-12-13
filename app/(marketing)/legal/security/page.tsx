import type { Metadata } from "next";
import Link from "next/link";
import { Lock, ShieldCheck, KeyRound, FileCode2 } from "lucide-react";
import { LegalDocLayout } from "@/components/legal-doc-layout";

export const metadata: Metadata = {
  title: "Security & Subprocessors | Atoll Admin",
  description: "Honest overview of implemented security safeguards and infrastructure providers.",
};

export default function SecurityPage() {
  return (
    <LegalDocLayout activePath="/legal/security">
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
            Security Overview
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            How Atoll Admin protects your workspace
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            We describe only the safeguards actually implemented in production, with no inflated
            badges or unverified certifications.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              icon: Lock,
              title: "Encryption in Transit & At Rest",
              body: "All traffic is served over HTTPS/TLS with HSTS enabled. Production data is stored in Supabase managed PostgreSQL with platform-managed encryption at rest.",
            },
            {
              icon: ShieldCheck,
              title: "Workspace Isolation (RLS)",
              body: "Database queries enforce PostgreSQL Row Level Security (RLS) tied to authenticated workspace memberships and role checks (Owner, Admin, Viewer).",
            },
            {
              icon: KeyRound,
              title: "Protected Automation Endpoints",
              body: "Telegram webhook calls verify an HTTP secret token, scheduled Cron jobs require a bearer secret, and private .ics feeds use random rotatable tokens.",
            },
            {
              icon: FileCode2,
              title: "Metadata-First Scope",
              body: "V1 stores structured dates, reference numbers, and file location links rather than bulk passport or contract file uploads, keeping sensitive data exposure minimal.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
                style={{ boxShadow: "var(--card-shadow)" }}
              >
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--brand-teal)]">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="mt-3 text-sm font-bold text-[var(--text-primary)]">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 text-xs text-[var(--text-secondary)]">
          <p className="font-semibold text-[var(--text-primary)]">Certification Transparency</p>
          <p className="mt-1.5 leading-relaxed">
            Atoll Admin is an early-stage V1 platform and does not currently hold independent ISO
            27001 or SOC 2 Type II certification. Our underlying infrastructure providers (Vercel and
            Supabase) maintain their own enterprise compliance programmes; see our{" "}
            <Link href="/legal/dpa" className="underline hover:text-[var(--text-primary)]">
              DPA Subprocessor List
            </Link>{" "}
            for the full provider register. To report a security concern, use our{" "}
            <Link href="/contact" className="underline hover:text-[var(--text-primary)]">
              Contact page
            </Link>
            .
          </p>
        </div>
      </div>
    </LegalDocLayout>
  );
}