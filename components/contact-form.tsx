"use client";

import { useActionState } from "react";
import { submitContactInquiry } from "@/app/(marketing)/contact/actions";

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContactInquiry, {
    error: null,
    message: null,
  });

  if (state.message) {
    return (
      <div className="rounded-xl border border-[var(--ok-border)] bg-[var(--ok-bg)] p-5 text-sm text-[var(--ok-text)]">
        <p className="font-semibold">Message Sent</p>
        <p className="mt-1 text-xs">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
          {state.error}
        </div>
      )}

      {/* Hidden honeypot field */}
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Full Name *
          </label>
          <input
            type="text"
            name="name"
            required
            placeholder="Your name"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Work Email *
          </label>
          <input
            type="email"
            name="email"
            required
            placeholder="you@company.com"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Company / Organization
          </label>
          <input
            type="text"
            name="organization"
            placeholder="Optional"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Topic</label>
          <select name="topic" defaultValue="pilot" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm">
            <option value="pilot">Pilot Access / Onboarding</option>
            <option value="operations">Operations Plan Inquiry</option>
            <option value="enterprise">Multi-Entity / Custom Setup</option>
            <option value="privacy">Privacy / Legal / DPA Request</option>
            <option value="general">General Question</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">Message *</label>
        <textarea
          name="message"
          rows={5}
          required
          placeholder="Tell us about your team, assets, or question (please avoid sending sensitive personal IDs or confidential contract attachments here)."
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Sending..." : "Send Inquiry"}
      </button>
    </form>
  );
}
