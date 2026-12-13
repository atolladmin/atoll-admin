"use client";

import { useActionState, useEffect, useState } from "react";
import { completeOrRenewObligation } from "@/app/(app)/obligations/actions";
import { addRecurrenceInterval, formatDateShort } from "@/lib/dates";

export function ObligationRenewalModal({
  obligationId,
  title,
  cycleNumber,
  currentDueDate,
  currentEvidenceLocation,
  recurrenceMode,
  recurrenceInterval,
  recurrenceUnit,
  today,
}: {
  obligationId: string;
  title: string;
  cycleNumber: number;
  currentDueDate: string | null;
  currentEvidenceLocation: string | null;
  recurrenceMode: string;
  recurrenceInterval: number | null;
  recurrenceUnit: string | null;
  today: string;
}) {
  const [open, setOpen] = useState(false);
  const defaultOutcome = recurrenceMode === "one_off" ? "completed" : "renewed";
  const [outcome, setOutcome] = useState<"renewed" | "completed" | "cancelled">(
    defaultOutcome
  );

  const baseDateForNext =
    recurrenceMode === "fixed" && currentDueDate ? currentDueDate : today;
  const suggestedNextDue =
    recurrenceMode !== "one_off"
      ? addRecurrenceInterval(baseDateForNext, recurrenceInterval, recurrenceUnit)
      : "";

  const [state, formAction, pending] = useActionState(completeOrRenewObligation, {
    error: null,
    message: null,
    completedTick: 0,
  });

  useEffect(() => {
    if (state.completedTick && state.completedTick > 0) {
      setOpen(false);
    }
  }, [state.completedTick]);

  return (
    <div className="space-y-3">
      {state.message && (
        <div className="rounded-lg border border-[var(--ok-border)] bg-[var(--ok-bg)] p-3 text-sm text-[var(--ok-text)]">
          {state.message}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOutcome(recurrenceMode === "one_off" ? "completed" : "renewed");
          setOpen(true);
        }}
        className="w-full rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
      >
        Mark as Renewed / Completed
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 text-[var(--text-primary)]"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-secondary)]">
                  Close Cycle #{cycleNumber}
                </p>
                <h2 className="mt-0.5 text-lg font-bold">{title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                Close
              </button>
            </div>

            {state.error && (
              <div className="mt-3 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-sm text-[var(--danger-text)]">
                {state.error}
              </div>
            )}

            <form action={formAction} className="mt-4 space-y-4">
              <input type="hidden" name="obligationId" value={obligationId} />
              <input type="hidden" name="outcome" value={outcome} />

              {/* Outcome Selector */}
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  What happened to this cycle?
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "renewed", label: "Renewed (Next Cycle)" },
                      { id: "completed", label: "Completed (Final)" },
                      { id: "cancelled", label: "Cancelled" },
                    ] as const
                  ).map((opt) => {
                    const active = outcome === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setOutcome(opt.id)}
                        className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--text-secondary)]">
                Cycle #{cycleNumber} (due {formatDateShort(currentDueDate)}) and its current evidence reference will be preserved automatically in <strong>Renewal History</strong>.
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-primary)]">
                    Completion / Renewal Date
                  </label>
                  <input
                    type="date"
                    name="completed_date"
                    defaultValue={today}
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>

                {outcome === "renewed" && (
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-primary)]">
                      Next Due / Expiry Date *
                    </label>
                    <input
                      type="date"
                      name="next_due_date"
                      required
                      defaultValue={suggestedNextDue}
                      className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>

              {outcome === "renewed" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)]">
                      New Issue / Effective Date (Optional)
                    </label>
                    <input
                      type="date"
                      name="next_effective_date"
                      defaultValue={today}
                      className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)]">
                      Next Notice Deadline (Optional)
                    </label>
                    <input
                      type="date"
                      name="next_notice_deadline"
                      className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {outcome !== "cancelled" && (
                <div>
                  <label className="block text-xs font-medium text-[var(--text-primary)]">
                    Updated Evidence Link or Physical Location (Optional)
                  </label>
                  <input
                    name="new_evidence_location"
                    defaultValue={currentEvidenceLocation ?? ""}
                    placeholder="Paste new Google Drive link or folder name..."
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Cycle Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  placeholder="e.g., Renewed with new policy # or inspected by surveyor..."
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60"
                >
                  {pending
                    ? "Saving..."
                    : outcome === "renewed"
                    ? "Save Renewal & Advance Cycle"
                    : outcome === "completed"
                    ? "Confirm Completed"
                    : "Confirm Cancelled"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
