import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { CsvImportWizard } from "@/components/csv-import-wizard";

async function ImportObligationsLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 text-sm text-[var(--text-secondary)]">
        Only Owners and Administrators can bulk import obligations.{" "}
        <Link href="/obligations" className="font-medium text-[var(--accent-primary)] underline">
          Back to Obligations
        </Link>
      </div>
    );
  }

  const supabase = await createClient();
  const [assetsRes, countRes] = await Promise.all([
    supabase
      .from("assets")
      .select("name")
      .eq("workspace_id", ctx.workspace.id)
      .neq("status", "archived"),
    supabase
      .from("obligations")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id)
      .eq("status", "active"),
  ]);

  const assetNames = ((assetsRes.data ?? []) as { name: string }[]).map((a) => a.name);
  const remainingSlots = ctx.workspace.max_active_obligations - (countRes.count ?? 0);

  return <CsvImportWizard assetNames={assetNames} remainingSlots={remainingSlots} />;
}

export default function ImportObligationsPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-[var(--text-secondary)]">Loading CSV importer...</p>}
    >
      <ImportObligationsLoader />
    </Suspense>
  );
}