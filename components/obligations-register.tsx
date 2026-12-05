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
          <h1 className="text-2xl font-bold">Obligations Register</h1>
          <p className="text-sm text-slate-600">
            Showing {filtered.length} of {obligations.length} obligations.
          </p>
        </div>
        {canEdit && (
          <Link
            href="/obligations/new"
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            + Add Obligation
          </Link>
        )}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-3.5 shadow-sm">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, supplier, ref #, or evidence..."
          className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
        />

        <select
          value={assetFilter}
          onChange={(e) => setAssetFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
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
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
        >
          <option value="open">Active & Drafts</option>
          <option value="active">Active Only</option>
          <option value="draft">Drafts Only</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
          <option value="all">All Statuses</option>
        </select>

        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            checked={assignedToMe}
            onChange={(e) => setAssignedToMe(e.target.checked)}
          />
          Assigned to me
        </label>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No obligations match your current filters.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Obligation</th>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => {
                const daysLeft =
                  item.status === "active" && item.primary_due_date
                    ? daysUntilDate(item.primary_due_date, today)
                    : null;

                const urgencyCls =
                  daysLeft === null
                    ? "bg-slate-100 text-slate-700"
                    : daysLeft < 0
                    ? "bg-red-100 text-red-800"
                    : daysLeft <= 30
                    ? "bg-amber-100 text-amber-800"
                    : "bg-slate-100 text-slate-700";

                const urgencyText =
                  daysLeft === null
                    ? item.status
                    : daysLeft < 0
                    ? `Overdue (${Math.abs(daysLeft)}d)`
                    : daysLeft === 0
                    ? "Due Today"
                    : `In ${daysLeft}d`;

                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/obligations/${item.id}/edit`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {item.category}
                        {item.counterparty_name ? ` • ${item.counterparty_name}` : ""}
                      </p>
                      {item.evidence_location && (
                        <p className="text-xs text-slate-400">{item.evidence_location}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.assetName}</td>
                    <td className="px-4 py-3 text-slate-600">{item.ownerName}</td>
                    <td className="px-4 py-3 text-slate-700">
                      <div>{formatDateShort(item.primary_due_date)}</div>
                      {item.notice_deadline && (
                        <div className="text-xs text-amber-700">
                          Notice: {formatDateShort(item.notice_deadline)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded px-2 py-0.5 text-xs font-semibold capitalize ${urgencyCls}`}>
                        {urgencyText}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canEdit && (
                        <Link
                          href={`/obligations/${item.id}/edit`}
                          className="text-xs font-medium text-slate-700 underline"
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