import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getWorkspaceAssetsAndMembers } from "@/lib/obligations.server";
import { DUE_TYPE_LABELS } from "@/lib/obligations";
import {
  daysUntilDate,
  formatDateShort,
  getTodayInTimezone,
} from "@/lib/dates";
import {
  archiveObligation,
  toggleRemindersPause,
} from "@/app/(app)/obligations/actions";
import { ObligationRenewalModal } from "@/components/obligation-renewal-modal";
import { SmartEvidenceLink } from "@/components/smart-evidence-link";

type CycleRow = {
  id: string;
  cycle_number: number;
  effective_date: string | null;
  due_date: string | null;
  completed_at: string;
  completed_by: string | null;
  outcome: string;
  evidence_location: string | null;
  notes: string | null;
};

type NotifLogRow = {
  id: string;
  channel: string;
  trigger_type: string;
  offset_days: number;
  status: string;
  recipient_address: string;
  error_message: string | null;
  sent_at: string | null;
  created_at: string;
};

async function ObligationDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, ctx] = await Promise.all([params, getActiveWorkspaceContext()]);
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const [obRes, cyclesRes, logsRes, lookup] = await Promise.all([
    supabase
      .from("obligations")
      .select("*")
      .eq("id", id)
      .eq("workspace_id", ctx.workspace.id)
      .single(),
    supabase
      .from("obligation_cycles")
      .select(
        "id, cycle_number, effective_date, due_date, completed_at, completed_by, outcome, evidence_location, notes"
      )
      .eq("obligation_id", id)
      .eq("workspace_id", ctx.workspace.id)
      .order("cycle_number", { ascending: false }),
    supabase
      .from("notification_logs")
      .select(
        "id, channel, trigger_type, offset_days, status, recipient_address, error_message, sent_at, created_at"
      )
      .eq("obligation_id", id)
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false })
      .limit(10),
    getWorkspaceAssetsAndMembers(ctx.workspace.id),
  ]);

  const ob = obRes.data;
  if (!ob) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
        <p className="text-sm text-[var(--text-secondary)]">Obligation not found.</p>
        <Link
          href="/obligations"
          className="mt-3 inline-block text-sm font-medium text-[var(--accent-primary)] hover:underline"
        >
          &larr; Back to Obligations
        </Link>
      </div>
    );
  }

  const canEdit = ctx.role === "owner" || ctx.role === "admin";
  const asset = ob.asset_id
    ? lookup.assets.find((a) => a.id === ob.asset_id) ?? null
    : null;
  const memberMap = new Map(lookup.members.map((m) => [m.userId, m.fullName]));
  const ownerName = ob.assigned_to
    ? memberMap.get(ob.assigned_to) ?? "Team Member"
    : "Unassigned";
  const escalationName = ob.escalation_user_id
    ? memberMap.get(ob.escalation_user_id) ?? "Assigned Escalation Contact"
    : "Workspace Owners & Admins";

  const upcomingDays = Array.isArray(ob.reminder_days_before)
    ? (ob.reminder_days_before as number[])
    : [];
  const overdueDays = Array.isArray(ob.overdue_reminder_days)
    ? (ob.overdue_reminder_days as number[])
    : [];

  const today = getTodayInTimezone(ctx.workspace.timezone);
  const daysLeft =
    ob.status === "active" && ob.primary_due_date
      ? daysUntilDate(ob.primary_due_date, today)
      : null;

  const noticeDaysLeft =
    ob.status === "active" && ob.notice_deadline
      ? daysUntilDate(ob.notice_deadline, today)
      : null;

  let badgeText = ob.status.toUpperCase();
  let badgeStyle = {
    backgroundColor: "var(--bg-elevated)",
    color: "var(--text-secondary)",
    borderColor: "var(--border-subtle)",
  };

  if (daysLeft !== null) {
    if (daysLeft < 0) {
      badgeText = `OVERDUE BY ${Math.abs(daysLeft)} DAYS`;
      badgeStyle = {
        backgroundColor: "var(--danger-bg)",
        color: "var(--danger-text)",
        borderColor: "var(--danger-border)",
      };
    } else if (daysLeft === 0) {
      badgeText = "DUE TODAY";
      badgeStyle = {
        backgroundColor: "var(--danger-bg)",
        color: "var(--danger-text)",
        borderColor: "var(--danger-border)",
      };
    } else if (daysLeft <= 30) {
      badgeText = `DUE IN ${daysLeft} DAYS`;
      badgeStyle = {
        backgroundColor: "var(--warn-bg)",
        color: "var(--warn-text)",
        borderColor: "var(--warn-border)",
      };
    } else {
      badgeText = `ON TRACK - IN ${daysLeft} DAYS`;
    }
  } else if (ob.status === "completed") {
    badgeStyle = {
      backgroundColor: "var(--ok-bg)",
      color: "var(--ok-text)",
      borderColor: "var(--ok-border)",
    };
  }

  const cycles = (cyclesRes.data ?? []) as CycleRow[];
  const logs = (logsRes.data ?? []) as NotifLogRow[];
  const recurrenceText =
    ob.recurrence_mode === "one_off"
      ? "One-off (does not repeat)"
      : `${
          ob.recurrence_mode === "fixed" ? "Fixed schedule" : "Renew on completion"
        } - every ${ob.recurrence_interval ?? 1} ${ob.recurrence_unit ?? "years"}`;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/obligations"
          className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
        >
          &larr; Back to Obligations
        </Link>

        {canEdit && (
          <div className="flex items-center gap-2">
            <Link
              href={`/obligations/${ob.id}/edit`}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
            >
              Edit
            </Link>
            {ob.status !== "archived" && (
              <form action={archiveObligation.bind(null, ob.id)}>
                <button
                  type="submit"
                  className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-1.5 text-xs font-medium text-[var(--danger-text)] hover:opacity-90"
                >
                  Archive
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Hero Card */}
      <section
        className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded border px-2.5 py-0.5 text-xs font-bold tracking-wide"
            style={badgeStyle}
          >
            {badgeText}
          </span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
            Cycle #{ob.current_cycle_number}
          </span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
            {ob.category}
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{ob.title}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Asset:{" "}
            {asset ? (
              <Link
                href={`/assets/${asset.id}`}
                className="font-medium text-[var(--accent-primary)] hover:underline"
              >
                {asset.name}
              </Link>
            ) : (
              <span className="font-medium text-[var(--text-primary)]">Company-Wide</span>
            )}{" "}
            • Owner: <span className="font-medium text-[var(--text-primary)]">{ownerName}</span>
          </p>
        </div>

        {canEdit && (ob.status === "active" || ob.status === "draft") && (
          <ObligationRenewalModal
            obligationId={ob.id}
            title={ob.title}
            cycleNumber={ob.current_cycle_number}
            currentDueDate={ob.primary_due_date}
            currentEvidenceLocation={ob.evidence_location}
            recurrenceMode={ob.recurrence_mode}
            recurrenceInterval={ob.recurrence_interval}
            recurrenceUnit={ob.recurrence_unit}
            today={today}
          />
        )}
      </section>

      {/* Key Dates */}
      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Key Dates &amp; Recurrence
        </h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3">
            <dt className="text-xs text-[var(--text-secondary)]">
              {DUE_TYPE_LABELS[ob.primary_due_type] ?? "Primary Due Date"} (Primary Trigger)
            </dt>
            <dd className="mt-0.5 font-semibold text-[var(--text-primary)]">
              {formatDateShort(ob.primary_due_date)}
            </dd>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3">
            <dt className="text-xs text-[var(--text-secondary)]">
              Cancellation / Notice Deadline
            </dt>
            <dd className="mt-0.5 font-semibold text-[var(--text-primary)]">
              {ob.notice_deadline ? (
                <span className="text-[var(--warn-text)]">
                  {formatDateShort(ob.notice_deadline)}
                  {noticeDaysLeft !== null
                    ? noticeDaysLeft < 0
                      ? ` (${Math.abs(noticeDaysLeft)}d ago)`
                      : ` (in ${noticeDaysLeft}d)`
                    : ""}
                </span>
              ) : (
                <span className="font-normal text-[var(--text-secondary)]">None set</span>
              )}
            </dd>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3">
            <dt className="text-xs text-[var(--text-secondary)]">Effective / Issue Date</dt>
            <dd className="mt-0.5 text-[var(--text-primary)]">
              {formatDateShort(ob.effective_date)}
            </dd>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3">
            <dt className="text-xs text-[var(--text-secondary)]">Recurrence</dt>
            <dd className="mt-0.5 text-[var(--text-primary)]">{recurrenceText}</dd>
          </div>

          {ob.inspection_date && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3">
              <dt className="text-xs text-[var(--text-secondary)]">Inspection / Review Date</dt>
              <dd className="mt-0.5 text-[var(--text-primary)]">
                {formatDateShort(ob.inspection_date)}
              </dd>
            </div>
          )}

          {(ob.payment_date || ob.payment_amount !== null) && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3">
              <dt className="text-xs text-[var(--text-secondary)]">Payment Details</dt>
              <dd className="mt-0.5 text-[var(--text-primary)]">
                {ob.payment_amount !== null
                  ? `${ob.payment_currency} ${Number(ob.payment_amount).toLocaleString()}`
                  : "Amount not set"}
                {ob.payment_date ? ` • Due ${formatDateShort(ob.payment_date)}` : ""}
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* Evidence & Reference */}
      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Evidence &amp; Reference
        </h2>
        <dl className="mt-3 space-y-2.5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
            <dt className="text-[var(--text-secondary)]">Evidence Link / Location</dt>
            <dd className="font-medium text-[var(--text-primary)]">
              <SmartEvidenceLink location={ob.evidence_location} />
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
            <dt className="text-[var(--text-secondary)]">Supplier / Counterparty</dt>
            <dd className="text-[var(--text-primary)]">{ob.counterparty_name || "-"}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
            <dt className="text-[var(--text-secondary)]">Issuing Authority</dt>
            <dd className="text-[var(--text-primary)]">{ob.authority_name || "-"}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">Reference / Policy #</dt>
            <dd className="text-[var(--text-primary)]">{ob.reference_number || "-"}</dd>
          </div>
        </dl>
        {ob.description && (
          <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--text-secondary)]">
            {ob.description}
          </div>
        )}
      </section>

      {/* Reminder Schedule & Delivery Log */}
      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Reminders &amp; Delivery Log
          </h2>
          {canEdit && ob.status === "active" && (
            <form action={toggleRemindersPause.bind(null, ob.id, ob.reminders_paused)}>
              <button
                type="submit"
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
              >
                {ob.reminders_paused ? "Resume Reminders" : "Pause Reminders"}
              </button>
            </form>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-primary)]">
            Status: {ob.reminders_paused ? "Paused" : "Active"}
          </span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-secondary)]">
            Channels:{" "}
            {[ob.notify_email ? "Email" : null, ob.notify_telegram ? "Telegram" : null]
              .filter(Boolean)
              .join(" + ") || "None"}
          </span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-secondary)]">
            Upcoming:{" "}
            {upcomingDays.length > 0
              ? upcomingDays.map((d) => (d === 0 ? "Due day" : `${d}d`)).join(", ")
              : "None"}
          </span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-secondary)]">
            Overdue:{" "}
            {overdueDays.length > 0
              ? `${overdueDays.map((d) => `${d}d`).join(", ")} (+ weekly after 14d)`
              : "Off"}
          </span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[var(--text-secondary)]">
            Escalation: {escalationName}
          </span>
        </div>

        {logs.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            No reminders sent for this obligation yet. Automated Email and Telegram delivery logs
            will appear here once scheduled daily checks run.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-xs">
            {logs.map((log) => {
              const offsetLabel =
                log.offset_days < 0
                  ? `${Math.abs(log.offset_days)}d overdue`
                  : log.offset_days === 0
                  ? "Due date"
                  : `${log.offset_days}d before`;

              return (
                <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div>
                    <span className="font-semibold capitalize text-[var(--text-primary)]">
                      {log.channel}
                    </span>{" "}
                    <span className="text-[var(--text-secondary)]">
                      ({offsetLabel} • {log.trigger_type}) -&gt; {log.recipient_address}
                    </span>
                    {log.error_message && (
                      <p className="mt-0.5 text-[var(--danger-text)]">{log.error_message}</p>
                    )}
                  </div>
                  <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 capitalize text-[var(--text-secondary)]">
                    {log.status} •{" "}
                    {new Date(log.sent_at ?? log.created_at).toLocaleDateString("en-GB")}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Renewal History */}
      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Renewal &amp; Completion History ({cycles.length})
        </h2>

        {cycles.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            No past cycles recorded yet. When you mark this item renewed or completed, its prior
            period is archived here automatically.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[var(--border-subtle)]">
            {cycles.map((c) => {
              const who = c.completed_by
                ? memberMap.get(c.completed_by) ?? "Team Member"
                : "System";
              return (
                <div key={c.id} className="py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">
                        Cycle #{c.cycle_number}
                      </span>
                      <span className="rounded border border-[var(--ok-border)] bg-[var(--ok-bg)] px-2 py-0.5 text-xs font-medium capitalize text-[var(--ok-text)]">
                        {c.outcome}
                      </span>
                    </div>
                    <span className="text-xs text-[var(--text-secondary)]">
                      Recorded {new Date(c.completed_at).toLocaleDateString("en-GB")} by {who}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Prior Due Date: {formatDateShort(c.due_date)}
                    {c.evidence_location ? ` • Archived Evidence: ${c.evidence_location}` : ""}
                  </p>
                  {c.notes && (
                    <p className="mt-1 text-xs text-[var(--text-primary)]">{c.notes}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ObligationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={<p className="text-sm text-[var(--text-secondary)]">Loading obligation...</p>}
    >
      <ObligationDetailContent params={params} />
    </Suspense>
  );
}