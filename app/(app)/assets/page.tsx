import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { AssetsManager, type AssetCardItem } from "@/components/assets-manager";
import { PageSkeleton } from "@/components/page-skeleton";

async function AssetsLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const [assetsRes, obsRes] = await Promise.all([
    supabase
      .from("assets")
      .select("id, name, asset_type, reference_code, location, notes, status")
      .eq("workspace_id", ctx.workspace.id)
      .order("name", { ascending: true }),
    supabase
      .from("obligations")
      .select("asset_id")
      .eq("workspace_id", ctx.workspace.id)
      .in("status", ["active", "draft"]),
  ]);

  const counts = new Map<string, number>();
  for (const row of (obsRes.data ?? []) as { asset_id: string | null }[]) {
    if (row.asset_id) {
      counts.set(row.asset_id, (counts.get(row.asset_id) ?? 0) + 1);
    }
  }

  const items: AssetCardItem[] = (
    (assetsRes.data ?? []) as Omit<AssetCardItem, "obligationCount">[]
  ).map((a) => ({
    ...a,
    obligationCount: counts.get(a.id) ?? 0,
  }));

  return (
    <AssetsManager
      assets={items}
      canEdit={ctx.role === "owner" || ctx.role === "admin"}
      maxAssets={ctx.workspace.max_assets}
    />
  );
}

export default function AssetsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading assets" />}>
      <AssetsLoader />
    </Suspense>
  );
}