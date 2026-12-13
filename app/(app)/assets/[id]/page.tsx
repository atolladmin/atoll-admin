import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { ASSET_TYPE_LABELS } from "@/lib/templates";
import { formatDateShort } from "@/lib/dates";

async function AssetDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const [assetRes, obsRes] = await Promise.all([
    supabase
      .from("assets")
      .select("id, name, asset_type, reference_code, location, notes, status")
      .eq("id", id)
      .eq("workspace_id", ctx.workspace.id)
      .single(),
    supabase
      .from("obligations")
      .select("id, title, category, status, primary_due_date, notice_deadline, evidence_location")
      .eq("workspace_id", ctx.workspace.id)
      .eq("asset_id", id)
      .order("primary_due_date", { ascending: true, nullsFirst: false }),
  ]);

  const asset = assetRes.data;
  if (!asset) {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
        <p className="text-sm text-[var(--text-secondary)]">Asset not found.</p>
        <Link href="/assets" className="mt-3 inline-block text-sm font-medium text-[var(--accent-primary)] hover:underline">
          ← Back to Assets
        </Link>
      </div>
    );
  }

  const obligations = (obsRes.data ?? []) as {
    id: string;
    title: string;
    category: string;
    status: string;
    primary_due_date: string | null;
    notice_deadline: string | null;
    evidence_location: string | null;
  }[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/assets" className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline">
            ← Back to Assets
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{asset.name}</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {ASSET_TYPE_LABELS[asset.asset_type] ?? asset.asset_type}
            {asset.location ? ` • ${asset.location}` : ""}
            {asset.reference_code ? ` • Ref: ${asset.reference_code}` : ""}
          </p>
        </div>

        {(ctx.role === "owner" || ctx.role === "admin") && (
          <Link
            href={`/obligations/new?assetId=${asset.id}`}
            className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
          >
            + Add Obligation for {asset.name}
          </Link>
        )}
      </div>

      {asset.notes && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-sm text-[var(--text-secondary)]">
          {asset.notes}
        </div>
      )}

      <div
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Linked Obligations ({obligations.length})
        </h2>

        {obligations.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            No obligations linked to this asset yet.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[var(--border-subtle)]">
            {obligations.map((ob) => (
              <div key={ob.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link
                    href={`/obligations/${ob.id}`}
                    className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                  >
                    {ob.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {ob.category} • Due: {formatDateShort(ob.primary_due_date)}
                    {ob.notice_deadline ? ` • Notice: ${formatDateShort(ob.notice_deadline)}` : ""}
                  </p>
                  {ob.evidence_location && (
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)] opacity-80">
                      Evidence: {ob.evidence_location}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs capitalize text-[var(--text-secondary)]">
                    {ob.status}
                  </span>
                  <Link
                    href={`/obligations/${ob.id}/edit`}
                    className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AssetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--text-secondary)]">Loading asset...</p>}>
      <AssetDetailContent params={params} />
    </Suspense>
  );
}
