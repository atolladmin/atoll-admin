import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { ASSET_TYPE_LABELS } from "@/lib/templates";

type AssetItem = {
  id: string;
  name: string;
  asset_type: string;
  reference_code: string | null;
  location: string | null;
  status: string;
};

async function AssetsList() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("assets")
    .select("id, name, asset_type, reference_code, location, status")
    .eq("workspace_id", ctx.workspace.id)
    .order("name", { ascending: true });

  const assets = (data ?? []) as AssetItem[];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Assets & Locations</h1>
        <p className="text-sm text-slate-600">
          Properties, vessels, and outlets in {ctx.workspace.name}. Add/Edit controls arrive in Milestone 4.4.
        </p>
      </div>

      {assets.length === 0 ? (
        <div className="rounded-xl border bg-white p-6 text-sm text-slate-500">
          No assets created yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {assets.map((asset) => (
            <div key={asset.id} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">{asset.name}</h2>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  {ASSET_TYPE_LABELS[asset.asset_type] ?? asset.asset_type}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {asset.location || "No location"} {asset.reference_code ? `• Ref: ${asset.reference_code}` : ""}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AssetsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading assets...</p>}>
      <AssetsList />
    </Suspense>
  );
}