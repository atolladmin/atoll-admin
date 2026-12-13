"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { saveAsset, toggleAssetArchive } from "@/app/(app)/assets/actions";
import { ASSET_TYPE_LABELS } from "@/lib/templates";

export type AssetCardItem = {
  id: string;
  name: string;
  asset_type: string;
  reference_code: string | null;
  location: string | null;
  notes: string | null;
  status: string;
  obligationCount: number;
};

function AssetFormPanel({
  editing,
  onClose,
}: {
  editing: AssetCardItem | null;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(saveAsset, {
    error: null,
  });

  return (
    <div
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
      style={{ boxShadow: "var(--card-shadow)" }}
    >
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          {editing ? `Edit Asset: ${editing.name}` : "Add New Asset"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          Close
        </button>
      </div>

      {state.error && (
        <div className="mt-3 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-sm text-[var(--danger-text)]">
          {state.error}
        </div>
      )}

      {state.success && (
        <div className="mt-3 flex items-center justify-between rounded-lg border border-[var(--ok-border)] bg-[var(--ok-bg)] p-3 text-sm text-[var(--ok-text)]">
          <span>Asset saved successfully.</span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold underline"
          >
            Done
          </button>
        </div>
      )}

      <form action={formAction} className="mt-4 space-y-4">
        {editing && <input type="hidden" name="assetId" value={editing.id} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)]">
              Asset Name *
            </label>
            <input
              name="name"
              required
              defaultValue={editing?.name ?? ""}
              placeholder="e.g., MV Coral Star or Beach House 2"
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)]">
              Asset Type *
            </label>
            <select
              name="asset_type"
              defaultValue={editing?.asset_type ?? "guesthouse_property"}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            >
              {Object.entries(ASSET_TYPE_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)]">
              Location / Island (Optional)
            </label>
            <input
              name="location"
              defaultValue={editing?.location ?? ""}
              placeholder="e.g., Maafushi or Hulhumale Lagoon"
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)]">
              Reference / Hull / Reg Code (Optional)
            </label>
            <input
              name="reference_code"
              defaultValue={editing?.reference_code ?? ""}
              placeholder="e.g., VSL-002 or GH-102"
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)]">
            Notes (Optional)
          </label>
          <textarea
            name="notes"
            rows={2}
            defaultValue={editing?.notes ?? ""}
            placeholder="Any operational context or key identifiers..."
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60"
          >
            {pending ? "Saving..." : editing ? "Save Changes" : "Create Asset"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AssetsManager({
  assets,
  canEdit,
  maxAssets,
}: {
  assets: AssetCardItem[];
  canEdit: boolean;
  maxAssets: number;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AssetCardItem | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const activeAssets = assets.filter((a) => a.status === "active");
  const visibleAssets = showArchived ? assets : activeAssets;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Assets & Locations</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {activeAssets.length} of {maxAssets} active assets used.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            Show archived
          </label>

          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
              className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
            >
              + Add Asset
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <AssetFormPanel
          key={editing?.id ?? "new"}
          editing={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}

      {visibleAssets.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 text-center text-sm text-[var(--text-secondary)]">
          No active assets yet. Add your first vessel, guesthouse, or location above.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visibleAssets.map((asset) => (
            <div
              key={asset.id}
              className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 ${
                asset.status === "archived" ? "opacity-65" : ""
              }`}
              style={{ boxShadow: "var(--card-shadow)" }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/assets/${asset.id}`}
                    className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                  >
                    {asset.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {asset.location || "No location"}
                    {asset.reference_code ? ` • Ref: ${asset.reference_code}` : ""}
                  </p>
                </div>
                <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                  {ASSET_TYPE_LABELS[asset.asset_type] ?? asset.asset_type}
                </span>
              </div>

              {asset.notes && (
                <p className="mt-2 line-clamp-2 text-xs text-[var(--text-secondary)]">{asset.notes}</p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                <Link
                  href={`/assets/${asset.id}`}
                  className="font-medium text-[var(--accent-primary)] hover:underline"
                >
                  {asset.obligationCount}{" "}
                  {asset.obligationCount === 1 ? "obligation" : "obligations"} →
                </Link>

                {canEdit && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(asset);
                        setShowForm(true);
                      }}
                      className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAssetArchive(asset.id, asset.status)}
                      className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      {asset.status === "archived" ? "Restore" : "Archive"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
