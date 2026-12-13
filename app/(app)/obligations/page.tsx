import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getWorkspaceAssetsAndMembers } from "@/lib/obligations.server";
import { getTodayInTimezone } from "@/lib/dates";
import {
  ObligationsRegisterClient,
  type RegisterObligation,
} from "@/components/obligations-register";
import { PageSkeleton } from "@/components/page-skeleton";

async function ObligationsLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const [obRes, lookup] = await Promise.all([
    supabase
      .from("obligations")
      .select(
        "id, asset_id, title, category, status, primary_due_date, notice_deadline, evidence_location, counterparty_name, reference_number, assigned_to"
      )
      .eq("workspace_id", ctx.workspace.id)
      .order("primary_due_date", { ascending: true, nullsFirst: false }),
    getWorkspaceAssetsAndMembers(ctx.workspace.id),
  ]);

  const assetMap = new Map(lookup.assets.map((a) => [a.id, a.name]));
  const memberMap = new Map(lookup.members.map((m) => [m.userId, m.fullName]));

  const rows: RegisterObligation[] = (
    (obRes.data ?? []) as Omit<RegisterObligation, "assetName" | "ownerName">[]
  ).map((o) => ({
    ...o,
    assetName: o.asset_id ? assetMap.get(o.asset_id) ?? "Asset" : "Company-Wide",
    ownerName: o.assigned_to ? memberMap.get(o.assigned_to) ?? "Unassigned" : "Unassigned",
  }));

  return (
    <ObligationsRegisterClient
      obligations={rows}
      assets={lookup.assets.map((a) => ({ id: a.id, name: a.name }))}
      today={getTodayInTimezone(ctx.workspace.timezone)}
      currentUserId={ctx.user.id}
      canEdit={ctx.role === "owner" || ctx.role === "admin"}
    />
  );
}

export default function ObligationsPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading obligations" />}>
      <ObligationsLoader />
    </Suspense>
  );
}