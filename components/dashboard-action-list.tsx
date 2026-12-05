"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatDateShort } from "@/lib/dates";

export type DashboardActionItem = {
  id: string;
  asset_id: string | null;
  assetName: string;
  title: string;
  category: string;
  primary_due_date: string;
  notice_deadline: string | null;
  evidence_location: string | null;
  assigned_to: string | null;
  ownerName: string;
  daysLeft: number;
};

export function DashboardActionList({
  items,
  assets,
  members,
  currentUserId,
}: {
  items: DashboardActionItem[];
  assets: { id: string; name: string }[];
  members: { userId: string; fullName: string }[];
  currentUserId: string;
}) {
  const [assetFilter, setAssetFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [assignedToMe, setAssignedToMe] = useState(false);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (assetFilter === "company_wide" && item.asset_id !== null) return false;
      if (assetFilter !== "all" && assetFilter !== "company_wide" && item.asset_id !== assetFilter) {
        return false;
      }
      if (assignedToMe && item.assigned_to !== currentUserId) return false;
      if (!assignedToMe && ownerFilter !== "all" && item.assigned_to !== ownerFilter) {
        return false;
      }
      return true;
    });
  }, [items, assetFilter, ownerFilter, assignedToMe, currentUserId]);

  return (
    <section
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
      style={{ boxShadow: "var(--card-shadow)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Needs Attention ({filtered.length})
        </h2>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={assetFilter}
            onChange={(e) => setAssetFilter(e.target.value)}
            className="rounded-lg border px-2.5 py-1.5 text-xs"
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
            value={assignedToMe ? currentUserId : ownerFilter}
            disabled={assignedToMe}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="rounded-lg border px-2.5 py-1.5 text-xs disabled:opacity-60"
          >
            <option value="all">All Owners</option>
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.fullName}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={assignedToMe}
              onChange={(e) => setAssignedToMe(e.target.checked)}
            />
            Assigned to me
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-4 text-sm text-[var(--text-secondary)]">
          No active obligations match these filters.
        </p>
      ) : (
        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {filtered.map((item) => {
            const badgeStyle =
              item.daysLeft <= 0
                ? {
                    backgroundColor: "var(--danger-bg)",
                    color: "var(--danger-text)",
                    borderColor: "var(--danger-border)",
                  }
                : item.daysLeft <= 30
                ? {
                    backgroundColor: "var(--warn-bg)",
                    color: "var(--warn-text)",
                    borderColor: "var(--warn-border)",
                  }
                : {
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-secondary)",
                    borderColor: "var(--border-subtle)",
                  };

            const badgeText =
              item.daysLeft < 0
                ? `Overdue (${Math.abs(item.daysLeft)}d)`
                : item.daysLeft === 0
                ? "Due Today"
                : item.daysLeft <= 30
                ? `Due in ${item.daysLeft}d`
                : `In ${item.daysLeft}d`;

            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded border px-2 py-0.5 text-xs font-semibold"
                      style={badgeStyle}
                    >
                      {badgeText}
                    </span>
                    <Link
                      href={`/obligations/${item.id}`}
                      className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                    >
                      {item.title}
                    </Link>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {item.assetName} • Owner: {item.ownerName} • Due{" "}
                    {formatDateShort(item.primary_due_date)}
                    {item.notice_deadline
                      ? ` • Notice: ${formatDateShort(item.notice_deadline)}`
                      : ""}
                  </p>
                  {item.evidence_location && (
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)] opacity-80">
                      Evidence: {item.evidence_location}
                    </p>
                  )}
                </div>

                <Link
                  href={`/obligations/${item.id}`}
                  className="shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  Open / Renew
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}