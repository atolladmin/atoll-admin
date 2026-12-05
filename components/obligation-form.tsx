"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { archiveObligation, saveObligation } from "@/app/(app)/obligations/actions";
import {
  CURRENCY_OPTIONS,
  DUE_TYPE_LABELS,
  OBLIGATION_CATEGORIES,
  REMINDER_DAY_OPTIONS,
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
  const selectedDays = new Set(
    existing?.reminder_days_before ?? [90, 60, 30, 14, 7, 0]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link href="/obligations" className="text-xs font-medium text-slate-500 hover:underline">
            ← Back to Obligations
          </Link>
          <h1 className="mt-1 text-2xl font-bold">
            {existing ? "Edit Obligation" : "Add Obligation"}
          </h1>
        </div>

        {existing && existing.status !== "archived" && (
          <form action={archiveObligation.bind(null, existing.id)}>
            <button
              type="submit"
              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              Archive Obligation
            </button>
          </form>
        )}
      </div>

      <form action={formAction} className="space-y-6 rounded-xl border bg-white p-6 shadow-sm">
        {existing && <input type="hidden" name="obligationId" value={existing.id} />}

        {state.error && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {state.error}
          </div>
        )}

        {/* Essential Top Fields */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Obligation Title *
            </label>
            <input
              name="title"
              required
              defaultValue={existing?.title ?? ""}
              placeholder="e.g., Vessel Safety & Seaworthiness Certificate"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Asset / Location
              </label>
              <select
                name="asset_id"
                defaultValue={existing?.asset_id ?? defaultAssetId ?? ""}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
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
              <label className="block text-sm font-medium text-slate-700">
                Category *
              </label>
              <select
                name="category"
                defaultValue={existing?.category ?? "Operating Licence"}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                {OBLIGATION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Primary Trigger Date {existing?.status === "draft" ? "(Add date to activate)" : "*"}
              </label>
              <input
                type="date"
                name="primary_due_date"
                defaultValue={existing?.primary_due_date ?? ""}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Date Type
              </label>
              <select
                name="primary_due_type"
                defaultValue={existing?.primary_due_type ?? "expiry"}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                {Object.entries(DUE_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Responsible Person
              </label>
              <select
                name="assigned_to"
                defaultValue={existing?.assigned_to ?? currentUserId}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.fullName} ({m.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                name="status"
                defaultValue={existing?.status === "draft" ? "active" : existing?.status ?? "active"}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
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
            <label className="block text-sm font-medium text-slate-700">
              Evidence Link or Physical Location (Optional — no file upload in V1)
            </label>
            <input
              name="evidence_location"
              defaultValue={existing?.evidence_location ?? ""}
              placeholder="https://drive.google.com/... or Male Office – Blue Binder"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Progressive Disclosure: More Dates & Details */}
        <div className="rounded-lg border border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => setShowMore(!showMore)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-800"
          >
            <span>More Dates, Recurrence & Counterparty Details</span>
            <span className="text-xs font-medium text-slate-500">
              {showMore ? "Hide" : "Expand"}
            </span>
          </button>

          {showMore && (
            <div className="space-y-4 border-t border-slate-200 bg-white p-4 rounded-b-lg">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Cancellation / Non-Renewal Notice Deadline
                  </label>
                  <input
                    type="date"
                    name="notice_deadline"
                    defaultValue={existing?.notice_deadline ?? ""}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Effective / Issue Date
                  </label>
                  <input
                    type="date"
                    name="effective_date"
                    defaultValue={existing?.effective_date ?? ""}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Inspection / Review Date
                  </label>
                  <input
                    type="date"
                    name="inspection_date"
                    defaultValue={existing?.inspection_date ?? ""}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Payment Due Date
                  </label>
                  <input
                    type="date"
                    name="payment_date"
                    defaultValue={existing?.payment_date ?? ""}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Estimated Amount (Optional)
                  </label>
                  <div className="mt-1 flex gap-2">
                    <select
                      name="payment_currency"
                      defaultValue={existing?.payment_currency ?? "USD"}
                      className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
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
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Recurrence Pattern
                  </label>
                  <select
                    name="recurrence_mode"
                    value={recurrenceMode}
                    onChange={(e) => setRecurrenceMode(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
                    <label className="block text-xs font-medium text-slate-700">
                      Repeat Every (Number)
                    </label>
                    <input
                      type="number"
                      min="1"
                      name="recurrence_interval"
                      defaultValue={existing?.recurrence_interval ?? 1}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Unit
                    </label>
                    <select
                      name="recurrence_unit"
                      defaultValue={existing?.recurrence_unit ?? "years"}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
                  <label className="block text-xs font-medium text-slate-700">
                    Supplier / Counterparty
                  </label>
                  <input
                    name="counterparty_name"
                    defaultValue={existing?.counterparty_name ?? ""}
                    placeholder="e.g., Allied Insurance"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Issuing Authority
                  </label>
                  <input
                    name="authority_name"
                    defaultValue={existing?.authority_name ?? ""}
                    placeholder="e.g., Ministry of Transport"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Reference / Policy #
                  </label>
                  <input
                    name="reference_number"
                    defaultValue={existing?.reference_number ?? ""}
                    placeholder="e.g., VSC-2026-0412"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Notes
                </label>
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={existing?.description ?? ""}
                  placeholder="Renewal steps, broker contact notes, or preconditions..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Reminders Section */}
        <div className="space-y-3 border-t border-slate-200 pt-4">
          <p className="text-sm font-semibold text-slate-800">Reminder Settings</p>

          <div className="flex flex-wrap gap-5 text-sm">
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
            <label className="flex items-center gap-2 text-slate-600">
              <input
                type="checkbox"
                name="reminders_paused"
                defaultChecked={existing?.reminders_paused ?? false}
              />
              Pause reminders for this item
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            {REMINDER_DAY_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs"
              >
                <input
                  type="checkbox"
                  name="reminder_days_before"
                  value={opt.value}
                  defaultChecked={selectedDays.has(opt.value)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
          <Link
            href="/obligations"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {pending ? "Saving..." : existing ? "Save Changes" : "Save Obligation"}
          </button>
        </div>
      </form>
    </div>
  );
}