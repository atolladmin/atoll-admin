"use client";

import { useActionState } from "react";
import { submitProductFeedback } from "@/app/(app)/feedback/actions";

export function FeedbackForm() {
  const [state, action, pending] = useActionState(submitProductFeedback, {
    error: null,
    message: null,
  });

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
          {state.error}
        </div>
      )}

      {state.message && (
        <div className="rounded-lg border border-[var(--ok-border)] bg-[var(--ok-bg)] p-3 text-xs text-[var(--ok-text)]">
          {state.message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Type
          </label>
          <select
            name="category"
            defaultValue="feature_idea"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          >
            <option value="feature_idea">Feature Request</option>
            <option value="workflow_friction">Workflow Friction</option>
            <option value="bug">Bug Report</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Area of App
          </label>
          <select
            name="area"
            defaultValue="obligations"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          >
            <option value="obligations">Obligations Register</option>
            <option value="reminders">Reminders &amp; Alerts</option>
            <option value="assets">Assets</option>
            <option value="calendar">Calendar &amp; .ics Feed</option>
            <option value="bulletins">Official Bulletins Watchlist</option>
            <option value="settings">Team &amp; Settings</option>
            <option value="general">General</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Details *
        </label>
        <textarea
          name="message"
          rows={4}
          required
          placeholder="Describe what would save your team time or what did not work as expected (please avoid pasting sensitive personal IDs or confidential files)."
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Submitting..." : "Submit Feedback"}
      </button>
    </form>
  );
}
