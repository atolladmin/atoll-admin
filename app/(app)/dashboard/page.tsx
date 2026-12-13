import { Suspense } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  History,
  Upload,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getWorkspaceAssetsAndMembers } from "@/lib/obligations.server";
import { daysUntilDate, getTodayInTimezone } from "@/lib/dates";
import {
  DashboardActionList,
  type DashboardActionItem,
} from "@/components/dashboard-action-list";
import { PageSkeleton } from "@/components/page-skeleton";

type ObligationRow = {
  id: string;
  asset_id: string | null;
  title: string;
  category: string;
  status: string;
  primary_due_date: string | null;
  notice_deadline: string | null;
  evidence_location: string | null;
  assigned_to: string | null;
};

type ActivityRow = { id: string; summary: string; created_at: string };

async function DashboardContent() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const wsId = ctx.workspace.id;

  const [obRes, lookup, actRes] = await Promise.all([
    supabase
      .from("obligations")
      .select(
        "id, asset_id, title, category, status, primary_due_date, notice_deadline, evidence_location, assigned_to"
      )
      .eq("workspace_id", wsId)
      .in("status", ["active", "draft"])
      .order("primary_due_date", { ascending: true, nullsFirst: false }),
    getWorkspaceAssetsAndMembers(wsId),
    supabase
      .from("activity_logs")
      .select("id, summary, created_at")
      .eq("workspace_id", wsId)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const obligations = (obRes.data ?? []) as ObligationRow[];
  const assetMap = new Map(lookup.assets.map((a) => [a.id, a.name]));
  const memberMap = new Map(lookup.members.map((m) => [m.userId, m.fullName]));
  const activities = (actRes.data ?? []) as ActivityRow[];

  const today = getTodayInTimezone(ctx.workspace.timezone);
  const activeItems: DashboardActionItem[] = obligations
    .filter((o) => o.status === "active" && o.primary_due_date)
    .map((o) => ({
      id: o.id,
      asset_id: o.asset_id,
      assetName: o.asset_id ? assetMap.get(o.asset_id) ?? "Asset" : "Company-Wide",
      title: o.title,
      category: o.category,
      primary_due_date: o.primary_due_date!,
      notice_deadline: o.notice_deadline,
      evidence_location: o.evidence_location,
      assigned_to: o.assigned_to,
      ownerName: o.assigned_to ? memberMap.get(o.assigned_to) ?? "Unassigned" : "Unassigned",
      daysLeft: daysUntilDate(o.primary_due_date!, today),
    }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const drafts = obligations.filter((o) => o.status === "draft");
  const overdue = activeItems.filter((o) => o.daysLeft < 0);
  const due7 = activeItems.filter((o) => o.daysLeft >= 0 && o.daysLeft <= 7);
  const due30 = activeItems.filter((o) => o.daysLeft >= 0 && o.daysLeft <= 30);
  const canEdit = ctx.role === "owner" || ctx.role === "admin";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {ctx.workspace.name} • Time zone: {ctx.workspace.timezone}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && activeItems.length === 0 && (
            <Link
              href="/obligations/import"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-teal)]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import CSV</span>
            </Link>
          )}
          <Link
            href="/obligations"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-teal)]"
          >
            <span>Open Register</span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
          </Link>
        </div>
      </div>

      {/* Summary Counters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor: overdue.length > 0 ? "var(--danger-bg)" : "var(--bg-secondary)",
            borderColor: overdue.length > 0 ? "var(--danger-border)" : "var(--border-subtle)",
            boxShadow: "var(--card-shadow)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Overdue
            </p>
            <AlertTriangle
              className="h-4 w-4 shrink-0"
              style={{
                color: overdue.length > 0 ? "var(--danger-text)" : "var(--text-secondary)",
              }}
            />
          </div>
          <p
            className="mt-2 text-3xl font-bold tabular-nums"
            style={{ color: overdue.length > 0 ? "var(--danger-text)" : "var(--text-primary)" }}
          >
            {overdue.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            {overdue.length > 0 ? "Requires immediate review" : "All obligations current"}
          </p>
        </div>

        <div
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Due in 7 Days
            </p>
            <Clock className="h-4 w-4 shrink-0 text-[var(--warn-text)]" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[var(--warn-text)]">
            {due7.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">Immediate window</p>
        </div>

        <div
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Due in 30 Days
            </p>
            <CalendarClock className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[var(--text-primary)]">
            {due30.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">Upcoming renewals</p>
        </div>

        <div
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Active Total
            </p>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand-teal)]" />
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[var(--text-primary)]">
            {activeItems.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
            Across {lookup.assets.length} asset{lookup.assets.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {/* Main Action List */}
      <DashboardActionList
        items={activeItems}
        assets={lookup.assets.map((a) => ({ id: a.id, name: a.name }))}
        members={lookup.members.map((m) => ({ userId: m.userId, fullName: m.fullName }))}
        currentUserId={ctx.user.id}
      />

      {/* Secondary Panels: Drafts + Recent Activity */}
      <div className="grid gap-5 lg:grid-cols-2">
        {drafts.length > 0 && (
          <section
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <div className="flex items-center gap-2">
              <FileEdit className="h-4 w-4 text-[var(--brand-teal)]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Drafts Waiting for Dates ({drafts.length})
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Add a primary due date to activate scheduled reminders.
            </p>
            <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-sm">
              {drafts.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link
                    href={`/obligations/${d.id}/edit`}
                    className="truncate font-medium text-[var(--text-primary)] hover:text-[var(--accent-secondary)] hover:underline"
                  >
                    {d.title}
                  </Link>
                  <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                    {d.category}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section
          className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 ${
            drafts.length === 0 ? "lg:col-span-2" : ""
          }`}
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--brand-teal)]" />
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Recent Activity</h2>
          </div>

          {activities.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              No recent activity logged yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-xs text-[var(--text-primary)]">
              {activities.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="leading-relaxed">{a.summary}</span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                    {new Date(a.created_at).toLocaleDateString("en-GB")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading dashboard" />}>
      <DashboardContent />
    </Suspense>
  );
}