"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { daysUntilDate, formatDateShort } from "@/lib/dates";

export type RegisterObligation = {
  id: string;
  asset_id: string | null;
  assetName: string;
  title: string;
  category: string;
  status: string;
  primary_due_date: string | null;
  notice_deadline: string | null;
  evidence_location: string | null;
  counterparty_name: string | null;
  reference_number: string | null;
  assigned_to: string | null;
  ownerName: string;
};

export function ObligationsRegisterClient({
  obligations,
  assets,
  today,
  currentUserId,
  canEdit,
}: {
  obligations: RegisterObligation[];
  assets: { id: string; name: string }[];
  today: string;
  currentUserId: string;
  canEdit: boolean;
}) {
  const [search, setSearch] = useState("");
  const [assetFilter, setAssetFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("open");
  const [assignedToMe, setAssignedToMe] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return obligations.filter((item) => {
      if (statusFilter === "open" && !["active", "draft"].includes(item.status)) {
        return false;
      }
      if (statusFilter !== "all" && statusFilter !== "open" && item.status !== statusFilter) {
        return false;
      }
      if (assetFilter === "company_wide" && item.asset_id !== null) return false;
      if (assetFilter !== "all" && assetFilter !== "company_wide" && item.asset_id !== assetFilter) {
        return false;
      }
      if (assignedToMe && item.assigned_to !== currentUserId) return false;

      if (q.length > 0) {
        const haystack = [
          item.title,
          item.assetName,
          item.category,
          item.counterparty_name ?? "",
          item.reference_number ?? "",
          item.evidence_location ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [obligations, search, assetFilter, statusFilter, assignedToMe, currentUserId]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Obligations Register</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Showing {filtered.length} of {obligations.length} obligations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/export/csv"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
          >
            Export CSV
          </a>
          {canEdit && (
          <Link
            href="/obligations/new"
            className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            + Add Obligation
          </Link>
        )}
        </div>
      </div>

      <div
        className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, supplier, ref #, or evidence..."
          className="min-w-[200px] flex-1 rounded-lg border px-3 py-1.5 text-sm"
        />

        <select
          value={assetFilter}
          onChange={(e) => setAssetFilter(e.target.value)}
          className="rounded-lg border px-2.5 py-1.5 text-sm"
        >
          <option value="all">All Assets</option>
          <option value="company_wide">Company-Wide</option>
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border px-2.5 py-1.5 text-sm"
        >
          <option value="open">Active & Drafts</option>
          <option value="active">Active Only</option>
          <option value="draft">Drafts Only</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
          <option value="all">All Statuses</option>
        </select>

        <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={assignedToMe}
            onChange={(e) => setAssignedToMe(e.target.checked)}
          />
          Assigned to me
        </label>
      </div>

      <div
        className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
            No obligations match your current filters.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs uppercase text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3">Obligation</th>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((item) => {
                const daysLeft =
                  item.status === "active" && item.primary_due_date
                    ? daysUntilDate(item.primary_due_date, today)
                    : null;

                const badgeStyle =
                  daysLeft === null
                    ? { backgroundColor: "var(--bg-elevated)", color: "var(--text-secondary)", borderColor: "var(--border-subtle)" }
                    : daysLeft <= 0
                    ? { backgroundColor: "var(--danger-bg)", color: "var(--danger-text)", borderColor: "var(--danger-border)" }
                    : daysLeft <= 30
                    ? { backgroundColor: "var(--warn-bg)", color: "var(--warn-text)", borderColor: "var(--warn-border)" }
                    : { backgroundColor: "var(--bg-elevated)", color: "var(--text-secondary)", borderColor: "var(--border-subtle)" };

                const urgencyText =
                  daysLeft === null
                    ? item.status
                    : daysLeft < 0
                    ? `Overdue (${Math.abs(daysLeft)}d)`
                    : daysLeft === 0
                    ? "Due Today"
                    : `In ${daysLeft}d`;

                return (
                  <tr key={item.id} className="transition hover:bg-[var(--bg-elevated)]">
                    <td className="px-4 py-3">
                      <Link
                        href={`/obligations/${item.id}`}
                        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {item.category}
                        {item.counterparty_name ? ` • ${item.counterparty_name}` : ""}
                      </p>
                      {item.evidence_location && (
                        <p className="text-xs text-[var(--text-secondary)] opacity-75">
                          {item.evidence_location}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{item.assetName}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{item.ownerName}</td>
                    <td className="px-4 py-3 text-[var(--text-primary)]">
                      <div>{formatDateShort(item.primary_due_date)}</div>
                      {item.notice_deadline && (
                        <div className="text-xs text-[var(--warn-text)]">
                          Notice: {formatDateShort(item.notice_deadline)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="rounded border px-2 py-0.5 text-xs font-semibold capitalize"
                        style={badgeStyle}
                      >
                        {urgencyText}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canEdit && (
                        <Link
                          href={`/obligations/${item.id}/edit`}
                          className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                        >
                          Edit
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}