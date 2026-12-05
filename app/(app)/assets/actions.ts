"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";

export type AssetActionState = {
  error: string | null;
  success?: boolean;
};

export async function saveAsset(
  _prevState: AssetActionState,
  formData: FormData
): Promise<AssetActionState> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can manage assets." };
  }

  const assetId = String(formData.get("assetId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const assetType = String(formData.get("asset_type") ?? "other").trim();
  const referenceCode = String(formData.get("reference_code") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (name.length < 2) {
    return { error: "Asset name must be at least 2 characters." };
  }

  const supabase = await createClient();

  if (!assetId) {
    const { count } = await supabase
      .from("assets")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id)
      .eq("status", "active");

    if ((count ?? 0) >= ctx.workspace.max_assets) {
      return {
        error: `Plan limit reached (${ctx.workspace.max_assets} active assets). Archive an unused asset or upgrade your plan.`,
      };
    }

    const { data: created, error } = await supabase
      .from("assets")
      .insert({
        workspace_id: ctx.workspace.id,
        name,
        asset_type: assetType,
        reference_code: referenceCode,
        location,
        notes,
      })
      .select("id")
      .single();

    if (error) return { error: error.message };

    await supabase.from("activity_logs").insert({
      workspace_id: ctx.workspace.id,
      actor_user_id: ctx.user.id,
      entity_type: "asset",
      entity_id: created.id,
      action: "created",
      summary: `Added asset "${name}"`,
    });
  } else {
    const { error } = await supabase
      .from("assets")
      .update({
        name,
        asset_type: assetType,
        reference_code: referenceCode,
        location,
        notes,
      })
      .eq("id", assetId)
      .eq("workspace_id", ctx.workspace.id);

    if (error) return { error: error.message };

    await supabase.from("activity_logs").insert({
      workspace_id: ctx.workspace.id,
      actor_user_id: ctx.user.id,
      entity_type: "asset",
      entity_id: assetId,
      action: "updated",
      summary: `Updated asset "${name}"`,
    });
  }

  revalidatePath("/assets");
  revalidatePath("/dashboard");
  revalidatePath("/obligations");
  return { error: null, success: true };
}

export async function toggleAssetArchive(assetId: string, currentStatus: string) {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return;
  if (ctx.role !== "owner" && ctx.role !== "admin") return;

  const nextStatus = currentStatus === "archived" ? "active" : "archived";
  const supabase = await createClient();

  const { data: asset } = await supabase
    .from("assets")
    .update({ status: nextStatus })
    .eq("id", assetId)
    .eq("workspace_id", ctx.workspace.id)
    .select("name")
    .single();

  if (asset) {
    await supabase.from("activity_logs").insert({
      workspace_id: ctx.workspace.id,
      actor_user_id: ctx.user.id,
      entity_type: "asset",
      entity_id: assetId,
      action: nextStatus === "archived" ? "archived" : "restored",
      summary: `${nextStatus === "archived" ? "Archived" : "Restored"} asset "${asset.name}"`,
    });
  }

  revalidatePath("/assets");
  revalidatePath(`/assets/${assetId}`);
  revalidatePath("/dashboard");
}