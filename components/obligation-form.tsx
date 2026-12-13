"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { archiveObligation, saveObligation } from "@/app/(app)/obligations/actions";
import { ReminderDaysPicker } from "@/components/reminder-days-picker";
import {
  CURRENCY_OPTIONS,
  DUE_TYPE_LABELS,
  OBLIGATION_CATEGORIES,
  type AssetOption,
  type MemberOption,
} from "@/lib/obligations";

export type ExistingObligation = {
  id: string;
  asset_id: string | null;
  title: string;
  category: string;
  description: string | null;
  counterparty_name: string | null;
  authority_name: string | null;
  reference_number: string | null;
  evidence_location: string | null;
  assigned_to: string | null;
  escalation_user_id?: string | null;
  status: string;
  effective_date: string | null;
  primary_due_date: string | null;
  primary_due_type: string;
  notice_deadline: string | null;
  inspection_date: string | null;
  payment_date: string | null;
  payment_amount: number | null;
  payment_currency: string;
  recurrence_mode: string;
  recurrence_interval: number | null;
  recurrence_unit: string | null;
  reminder_days_before: number[];
  overdue_reminder_days?: number[];
  reminders_paused: boolean;
  notify_email: boolean;
  notify_telegram: boolean;
};

export function ObligationForm({
  assets,
  members,
  currentUserId,
  defaultAssetId,
  existing,
}: {
  assets: AssetOption[];
  members: MemberOption[];
  currentUserId: string;
  defaultAssetId?: string | null;
  existing?: ExistingObligation | null;
}) {
  const [state, formAction, pending] = useActionState(saveObligation, {
    error: null,
  });

  const hasAdvancedData = Boolean(
    existing?.notice_deadline ||
      existing?.inspection_date ||
      existing?.payment_date ||
      existing?.payment_amount ||
      existing?.counterparty_name ||
      existing?.authority_name ||
      existing?.reference_number ||
      existing?.description ||
      (existing?.recurrence_mode && existing.recurrence_mode !== "one_off")
  );

  const [showMore, setShowMore] = useState(hasAdvancedData);
  const [recurrenceMode, setRecurrenceMode] = useState(
    existing?.recurrence_mode ?? "on_completion"
  );

  const activeAssets = assets.filter(
    (a) => a.status === "active" || a.id === existing?.asset_id
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link
            href={existing ? `/obligations/${existing.id}` : "/obligations"}
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
          >
            &larr; Back to Obligations
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {existing ? "Edit Obligation" : "Add Obligation"}
          </h1>
        </div>

        {existing && existing.status !== "archived" && (
          <form action={archiveObligation.bind(null, existing.id)}>
            <button
              type="submit"
              className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-1.5 text-xs font-medium text-[var(--danger-text)] hover:opacity-90"
            >
              Archive Obligation
            </button>
          </form>
        )}
      </div>

      <form
        action={formAction}
        className="space-y-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        {existing && <input type="hidden" name="obligationId" value={existing.id} />}

        {state.error && (
          <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-sm text-[var(--danger-text)]">
            {state.error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)]">
              Obligation Title *
            </label>
            <input
              name="title"
              required
              defaultValue={existing?.title ?? ""}
              placeholder="e.g., Vessel Safety & Seaworthiness Certificate"
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)]">
                Asset / Location
              </label>
              <select
                name="asset_id"
                defaultValue={existing?.asset_id ?? defaultAssetId ?? ""}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              >
                <option value="">Company-Wide (No specific asset)</option>
                {activeAssets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)]">
                Category *
              </label>
              <select
                name="category"
                defaultValue={existing?.category ?? "Operating Licence"}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              >
                {OBLIGATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)]">
                Primary Trigger Date {existing?.status === "draft" ? "(Add date to activate)" : "*"}
              </label>
              <input
                type="date"
                name="primary_due_date"
                defaultValue={existing?.primary_due_date ?? ""}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)]">
                Date Type
              </label>
              <select
                name="primary_due_type"
                defaultValue={existing?.primary_due_type ?? "expiry"}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              >
                {Object.entries(DUE_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)]">
                Responsible Person
              </label>
              <select
                name="assigned_to"
                defaultValue={existing?.assigned_to ?? currentUserId}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              >
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.fullName} ({m.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)]">
                Status
              </label>
              <select
                name="status"
                defaultValue={existing?.status === "draft" ? "active" : existing?.status ?? "active"}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              >
                <option value="active">Active (Reminders On)</option>
                <option value="draft">Draft (No Reminders Yet)</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)]">
              Evidence Link or Physical Location (Optional - paste a Drive/SharePoint URL for a clickable button)
            </label>
            <input
              name="evidence_location"
              defaultValue={existing?.evidence_location ?? ""}
              placeholder="https://drive.google.com/... or Male Office - Blue Binder"
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
          <button
            type="button"
            onClick={() => setShowMore(!showMore)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[var(--text-primary)]"
          >
            <span>More Dates, Recurrence &amp; Counterparty Details</span>
            <span className="text-xs font-medium text-[var(--accent-secondary)]">
              {showMore ? "Hide" : "Expand"}
            </span>
          </button>

          {showMore && (
            <div className="space-y-4 rounded-b-lg border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Cancellation / Non-Renewal Notice Deadline
                  </label>
                  <input
                    type="date"
                    name="notice_deadline"
                    defaultValue={existing?.notice_deadline ?? ""}
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Effective / Issue Date
                  </label>
                  <input
                    type="date"
                    name="effective_date"
                    defaultValue={existing?.effective_date ?? ""}
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Inspection / Review Date
                  </label>
                  <input
                    type="date"
                    name="inspection_date"
                    defaultValue={existing?.inspection_date ?? ""}
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Payment Due Date
                  </label>
                  <input
                    type="date"
                    name="payment_date"
                    defaultValue={existing?.payment_date ?? ""}
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Estimated Amount (Optional)
                  </label>
                  <div className="mt-1 flex gap-2">
                    <select
                      name="payment_currency"
                      defaultValue={existing?.payment_currency ?? "USD"}
                      className="w-24 rounded-lg border px-2 py-2 text-sm"
                    >
                      {CURRENCY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      name="payment_amount"
                      defaultValue={existing?.payment_amount ?? ""}
                      placeholder="0.00"
                      className="flex-1 rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Recurrence Pattern
                  </label>
                  <select
                    name="recurrence_mode"
                    value={recurrenceMode}
                    onChange={(e) => setRecurrenceMode(e.target.value)}
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  >
                    <option value="on_completion">Renew on completion (enter new expiry)</option>
                    <option value="fixed">Fixed schedule (repeats every N periods)</option>
                    <option value="one_off">One-off (does not repeat)</option>
                  </select>
                </div>
              </div>

              {recurrenceMode !== "one_off" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)]">
                      Repeat Every (Number)
                    </label>
                    <input
                      type="number"
                      min="1"
                      name="recurrence_interval"
                      defaultValue={existing?.recurrence_interval ?? 1}
                      className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)]">
                      Unit
                    </label>
                    <select
                      name="recurrence_unit"
                      defaultValue={existing?.recurrence_unit ?? "years"}
                      className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                    >
                      <option value="days">Days</option>
                      <option value="weeks">Weeks</option>
                      <option value="months">Months</option>
                      <option value="years">Years</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Supplier / Counterparty
                  </label>
                  <input
                    name="counterparty_name"
                    defaultValue={existing?.counterparty_name ?? ""}
                    placeholder="e.g., Allied Insurance"
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Issuing Authority
                  </label>
                  <input
                    name="authority_name"
                    defaultValue={existing?.authority_name ?? ""}
                    placeholder="e.g., Ministry of Transport"
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)]">
                    Reference / Policy #
                  </label>
                  <input
                    name="reference_number"
                    defaultValue={existing?.reference_number ?? ""}
                    placeholder="e.g., VSC-2026-0412"
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Notes
                </label>
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={existing?.description ?? ""}
                  placeholder="Renewal steps, broker contact notes, or preconditions..."
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-5 border-t border-[var(--border-subtle)] pt-4">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Reminder Settings</p>

          <div className="flex flex-wrap gap-5 text-sm text-[var(--text-primary)]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="notify_email"
                defaultChecked={existing?.notify_email ?? true}
              />
              Email reminders
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="notify_telegram"
                defaultChecked={existing?.notify_telegram ?? true}
              />
              Telegram alerts
            </label>
            <label className="flex items-center gap-2 text-[var(--text-secondary)]">
              <input
                type="checkbox"
                name="reminders_paused"
                defaultChecked={existing?.reminders_paused ?? false}
              />
              Pause reminders for this item
            </label>
          </div>

          <div className="space-y-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
            <ReminderDaysPicker
              name="reminder_days_before"
              label="Upcoming Reminder Schedule (Days Before Due Date)"
              helperText="Toggle presets or add any custom whole numbers (0 to 730 days, e.g. 45, 21, 5)."
              initialDays={existing?.reminder_days_before ?? [90, 60, 30, 14, 7, 0]}
              presets={[180, 90, 60, 30, 14, 7, 3, 1, 0]}
              minDay={0}
              maxDay={730}
              sortDirection="desc"
              zeroLabel="Day of (0d)"
              unitSuffix="d before"
            />

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <ReminderDaysPicker
                name="overdue_reminder_days"
                label="Overdue Escalation Schedule (Days Past Due)"
                helperText="Alerts fire on these overdue offsets and repeat every 7 days after day 14 until renewed or paused."
                initialDays={existing?.overdue_reminder_days ?? [3, 7]}
                presets={[1, 3, 7, 14]}
                minDay={1}
                maxDay={365}
                sortDirection="asc"
                unitSuffix="d overdue"
              />
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                Overdue Escalation Recipient (Optional)
              </label>
              <select
                name="escalation_user_id"
                defaultValue={existing?.escalation_user_id ?? ""}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm sm:max-w-sm"
              >
                <option value="">All Workspace Owners &amp; Admins (Default)</option>
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.fullName} ({m.role})
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                Notified automatically alongside the Responsible Person whenever this item is overdue.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-4">
          <Link
            href={existing ? `/obligations/${existing.id}` : "/obligations"}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60"
          >
            {pending ? "Saving..." : existing ? "Save Changes" : "Save Obligation"}
          </button>
        </div>
      </form>
    </div>
  );
}
