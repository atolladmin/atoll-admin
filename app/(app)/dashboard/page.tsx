import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { daysUntilDate, formatDateShort, getTodayInTimezone } from "@/lib/dates";

type ObligationRow = {
  id: string;
  asset_id: string | null;
  title: string;
  category: string;
  status: string;
  primary_due_date: string | null;
  primary_due_type: string;
  evidence_location: string | null;
};

type AssetRow = { id: string; name: string };
type ActivityRow = { id: string; summary: string; created_at: string };

async function DashboardContent() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const wsId = ctx.workspace.id;

  const [obRes, assetRes, actRes] = await Promise.all([
    supabase
      .from("obligations")
      .select("id, asset_id, title, category, status, primary_due_date, primary_due_type, evidence_location")
      .eq("workspace_id", wsId)
      .in("status", ["active", "draft"])
      .order("primary_due_date", { ascending: true, nullsFirst: false }),
    supabase.from("assets").select("id, name").eq("workspace_id", wsId),
    supabase
      .from("activity_logs")
      .select("id, summary, created_at")
      .eq("workspace_id", wsId)
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const obligations = (obRes.data ?? []) as ObligationRow[];
  const assetMap = new Map<string, string>(
    ((assetRes.data ?? []) as AssetRow[]).map((a) => [a.id, a.name])
  );
  const activities = (actRes.data ?? []) as ActivityRow[];

  const today = getTodayInTimezone(ctx.workspace.timezone);
  const activeItems = obligations
    .filter((o) => o.status === "active" && o.primary_due_date)
    .map((o) => ({
      ...o,
      daysLeft: daysUntilDate(o.primary_due_date!, today),
      assetName: o.asset_id ? assetMap.get(o.asset_id) ?? "Unassigned Asset" : "Company-Wide",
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
        <Link href="/obligations" className="text-sm font-medium text-[var(--accent-primary)] hover:underline">
          View all obligations
        </Link>
      </div>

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

      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Needs Attention</h2>
        {activeItems.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            No active obligations yet. Add dates to your drafts below or create a new obligation.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[var(--border-subtle)]">
            {activeItems.map((item) => {
              const badgeStyle =
                item.daysLeft <= 0
                  ? { backgroundColor: "var(--danger-bg)", color: "var(--danger-text)", borderColor: "var(--danger-border)" }
                  : item.daysLeft <= 30
                  ? { backgroundColor: "var(--warn-bg)", color: "var(--warn-text)", borderColor: "var(--warn-border)" }
                  : { backgroundColor: "var(--bg-elevated)", color: "var(--text-secondary)", borderColor: "var(--border-subtle)" };

              const badgeText =
                item.daysLeft < 0
                  ? `Overdue (${Math.abs(item.daysLeft)}d)`
                  : item.daysLeft === 0
                  ? "Due Today"
                  : item.daysLeft <= 30
                  ? `Due in ${item.daysLeft}d`
                  : `In ${item.daysLeft}d`;

              return (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded border px-2 py-0.5 text-xs font-semibold"
                        style={badgeStyle}
                      >
                        {badgeText}
                      </span>
                      <Link
                        href={`/obligations/${item.id}/edit`}
                        className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                      >
                        {item.title}
                      </Link>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {item.assetName} • {item.category} • Due {formatDateShort(item.primary_due_date)}
                    </p>
                    {item.evidence_location && (
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)] opacity-80">
                        Evidence: {item.evidence_location}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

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
    <Suspense fallback={<p className="text-sm text-[var(--text-secondary)]">Loading dashboard...</p>}>
      <DashboardContent />
    </Suspense>
  );
}