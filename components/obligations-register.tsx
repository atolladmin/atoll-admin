"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  ExternalLink,
  Plus,
  Search,
  Upload,
} from "lucide-react";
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Obligations Register
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)] tabular-nums">
            Showing {filtered.length} of {obligations.length} obligations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/export/csv"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-teal)]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </a>
          {canEdit && (
            <>
              <Link
                href="/obligations/import"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-teal)]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import CSV</span>
              </Link>
              <Link
                href="/obligations/new"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Obligation</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, supplier, ref #, or evidence..."
            className="w-full rounded-lg border py-1.5 pl-8 pr-3 text-sm"
          />
        </div>

        <select
          aria-label="Filter by asset"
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
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border px-2.5 py-1.5 text-sm"
        >
          <option value="open">Active &amp; Drafts</option>
          <option value="active">Active Only</option>
          <option value="draft">Drafts Only</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
          <option value="all">All Statuses</option>
        </select>

        <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={assignedToMe}
            onChange={(e) => setAssignedToMe(e.target.checked)}
          />
          Assigned to me
        </label>
      </div>

      {/* Register Table */}
      <div
        className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        {filtered.length === 0 ? (
          <div className="space-y-3 p-10 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {obligations.length === 0
                ? "Your obligations register is empty."
                : "No obligations match your current filters."}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              {obligations.length === 0
                ? "Add your first licence, insurance policy, or contract manually, or upload an existing spreadsheet via CSV."
                : "Try clearing the search query or switching the status filter."}
            </p>
            {obligations.length === 0 && canEdit && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Link
                  href="/obligations/new"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Obligation</span>
                </Link>
                <Link
                  href="/obligations/import"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import CSV</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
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
                    ? {
                        backgroundColor: "var(--bg-elevated)",
                        color: "var(--text-secondary)",
                        borderColor: "var(--border-subtle)",
                      }
                    : daysLeft <= 0
                    ? {
                        backgroundColor: "var(--danger-bg)",
                        color: "var(--danger-text)",
                        borderColor: "var(--danger-border)",
                      }
                    : daysLeft <= 30
                    ? {
                        backgroundColor: "var(--warn-bg)",
                        color: "var(--warn-text)",
                        borderColor: "var(--warn-border)",
                      }
                    : {
                        backgroundColor: "var(--ok-bg)",
                        color: "var(--ok-text)",
                        borderColor: "var(--ok-border)",
                      };

                const urgencyText =
                  daysLeft === null
                    ? item.status
                    : daysLeft < 0
                    ? `Overdue (${Math.abs(daysLeft)}d)`
                    : daysLeft === 0
                    ? "Due Today"
                    : `In ${daysLeft}d`;

                const hasWebLink =
                  item.evidence_location && /^https?:\/\//i.test(item.evidence_location.trim());

                return (
                  <tr key={item.id} className="transition hover:bg-[var(--bg-elevated)]">
                    <td className="px-4 py-3">
                      <Link
                        href={`/obligations/${item.id}`}
                        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-secondary)] hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {item.category}
                        {item.counterparty_name ? ` • ${item.counterparty_name}` : ""}
                        {item.reference_number ? ` • #${item.reference_number}` : ""}
                      </p>
                      {item.evidence_location && (
                        <div className="mt-1">
                          {hasWebLink ? (
                            <a
                              href={item.evidence_location.trim()}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-secondary)] hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              <span>Document Link</span>
                            </a>
                          ) : (
                            <p className="truncate text-[11px] text-[var(--text-secondary)] opacity-80">
                              {item.evidence_location}
                            </p>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {item.assetName}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {item.ownerName}
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums text-[var(--text-primary)]">
                      <div className="font-medium">{formatDateShort(item.primary_due_date)}</div>
                      {item.notice_deadline && (
                        <div className="mt-0.5 text-[11px] text-[var(--warn-text)]">
                          Notice: {formatDateShort(item.notice_deadline)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-block whitespace-nowrap rounded border px-2 py-0.5 text-[11px] font-semibold capitalize tabular-nums"
                        style={badgeStyle}
                      >
                        {urgencyText}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canEdit && (
                        <Link
                          href={`/obligations/${item.id}/edit`}
                          className="text-xs font-semibold text-[var(--accent-secondary)] hover:underline"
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