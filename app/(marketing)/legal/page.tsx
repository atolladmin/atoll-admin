import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Legal & Trust Hub - Atoll Admin",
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
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)]">Legal &amp; Trust Hub</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Consolidated, plain-English legal and security documentation matching how Atoll Admin V1
          actually operates.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {DOCS.map((doc) => (
          <Link
            key={doc.href}
            href={doc.href}
            className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 transition hover:border-[var(--accent-primary)]"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <h2 className="text-base font-bold text-[var(--text-primary)]">{doc.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{doc.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}