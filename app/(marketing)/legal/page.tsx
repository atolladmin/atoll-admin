import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LegalDocLayout } from "@/components/legal-doc-layout";

export const metadata: Metadata = {
  title: "Legal & Trust Hub | Atoll Admin",
  description: "Terms of Service, Privacy Policy, Data Processing Addendum, and Security Overview.",
};

const DOCS = [
  {
    href: "/legal/terms",
    title: "Master Terms of Service (v1.0)",
    desc: "Governing customer contract, acceptable use, pilot terms, administrative & reminder disclaimers, and limitation of liability.",
  },
  {
    href: "/legal/privacy",
    title: "Privacy Policy (v1.0)",
    desc: "How we handle account data (Controller), workspace data (Processor), strictly necessary cookies, and retention.",
  },
  {
    href: "/legal/dpa",
    title: "Data Processing Addendum (v1.0)",
    desc: "Controller-processor processing terms, Subprocessor list (Annex B), and Technical & Organisational Measures (Annex C).",
  },
  {
    href: "/legal/security",
    title: "Security & Subprocessors Overview",
    desc: "Plain-English summary of implemented infrastructure safeguards and third-party service providers.",
  },
];

export default function LegalIndexPage() {
  return (
    <LegalDocLayout activePath="/legal">
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
            Documentation
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Legal &amp; Trust Hub
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Consolidated, plain-English legal and security documentation matching how Atoll Admin V1
            actually operates.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          {DOCS.map((doc) => (
            <Link
              key={doc.href}
              href={doc.href}
              className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 transition hover:border-[var(--brand-teal)]"
              style={{ boxShadow: "var(--card-shadow)" }}
            >
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">{doc.title}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {doc.desc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-secondary)]">
                <span>Read document</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </LegalDocLayout>
  );
}