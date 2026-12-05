import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getWorkspaceAssetsAndMembers } from "@/lib/obligations.server";
import { daysUntilDate, getTodayInTimezone } from "@/lib/dates";
import {
  DashboardActionList,
  type DashboardActionItem,
} from "@/components/dashboard-action-list";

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Dashboard</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {ctx.workspace.name} • Time zone: {ctx.workspace.timezone}
          </p>
        </div>
        <Link
          href="/obligations"
          className="text-sm font-medium text-[var(--accent-primary)] hover:underline"
        >
          View all obligations
        </Link>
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
          <p className="text-xs font-medium uppercase text-[var(--text-secondary)]">Overdue</p>
          <p
            className="mt-1 text-3xl font-bold"
            style={{ color: overdue.length > 0 ? "var(--danger-text)" : "var(--text-primary)" }}
          >
            {overdue.length}
          </p>
        </div>
        <div
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <p className="text-xs font-medium uppercase text-[var(--text-secondary)]">Due in 7 Days</p>
          <p className="mt-1 text-3xl font-bold text-[var(--warn-text)]">{due7.length}</p>
        </div>
        <div
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <p className="text-xs font-medium uppercase text-[var(--text-secondary)]">Due in 30 Days</p>
          <p className="mt-1 text-3xl font-bold text-[var(--text-primary)]">{due30.length}</p>
        </div>
        <div
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <p className="text-xs font-medium uppercase text-[var(--text-secondary)]">Active Total</p>
          <p className="mt-1 text-3xl font-bold text-[var(--accent-secondary)]">{activeItems.length}</p>
        </div>
      </div>

      <DashboardActionList
        items={activeItems}
        assets={lookup.assets.map((a) => ({ id: a.id, name: a.name }))}
        members={lookup.members.map((m) => ({ userId: m.userId, fullName: m.fullName }))}
        currentUserId={ctx.user.id}
      />

      {/* Drafts Waiting for Dates */}
      {drafts.length > 0 && (
        <section
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Drafts Waiting for Dates ({drafts.length})
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Click any draft below to add its due date and activate reminders.
          </p>
          <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-sm">
            {drafts.map((d) => (
              <li key={d.id} className="flex items-center justify-between py-2.5">
                <Link
                  href={`/obligations/${d.id}/edit`}
                  className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                >
                  {d.title}
                </Link>
                <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                  {d.category} • Draft
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Recent Activity */}
      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Recent Activity</h2>
        {activities.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--text-secondary)]">No recent activity logged yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-[var(--text-primary)]">
            {activities.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2 last:border-0"
              >
                <span>{a.summary}</span>
                <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                  {new Date(a.created_at).toLocaleDateString("en-GB")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-[var(--text-secondary)]">Loading dashboard...</p>}
    >
      <DashboardContent />
    </Suspense>
  );
}