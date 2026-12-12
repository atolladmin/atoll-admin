import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact — Atoll Admin",
  description: "Reach out about pilot access, pricing, data protection, or general questions.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-14 sm:px-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[var(--text-primary)]">Contact Atoll Admin</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Ask about the V1 Pilot, multi-entity setups, or privacy and DPA requests. Submitting
          this form creates no obligation or paid commitment.
        </p>
      </div>

      <div
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-8"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <ContactForm />
      </div>

      <p className="text-xs text-[var(--text-secondary)]">
        Information submitted through this form is handled under our{" "}
        <Link href="/legal/privacy" className="underline hover:text-[var(--text-primary)]">
          Privacy Policy
        </Link>
        . Please do not submit sensitive personal identification documents or confidential legal
        files via this contact form.
      </p>
    </div>
  );
}