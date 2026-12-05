"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TEMPLATE_PACKS, type TemplatePackId } from "@/lib/templates";

export type OnboardingState = {
  error: string | null;
};

export async function completeOnboarding(
  _prevState: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Your session expired. Please sign in again." };
  }

  const workspaceName = String(formData.get("workspaceName") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "Indian/Maldives").trim();
  const templateId = String(formData.get("templateId") ?? "blank").trim() as TemplatePackId;
  const firstAssetName = String(formData.get("firstAssetName") ?? "").trim();
  const firstAssetType = String(formData.get("firstAssetType") ?? "other").trim();
  const acceptedDisclaimer = formData.get("acceptedDisclaimer") === "on";

  if (workspaceName.length < 2) {
    return { error: "Please enter a business or workspace name (at least 2 characters)." };
  }

  if (!acceptedDisclaimer) {
    return {
      error: "Please confirm you understand Atoll Admin is an administrative tracker and does not provide legal or compliance advice.",
    };
  }

  const { data: workspaceId, error: wsError } = await supabase.rpc(
    "create_workspace_with_owner",
    {
      ws_name: workspaceName,
      ws_timezone: timezone,
      ws_template: templateId,
    }
  );

  if (wsError || !workspaceId) {
    return { error: wsError?.message ?? "Could not create workspace." };
  }

  let createdAssetId: string | null = null;
  if (firstAssetName.length > 0) {
    const { data: asset, error: assetError } = await supabase
      .from("assets")
      .insert({
        workspace_id: workspaceId,
        name: firstAssetName,
        asset_type: firstAssetType,
      })
      .select("id")
      .single();

    if (!assetError && asset) {
      createdAssetId = asset.id;
    }
  }

  const pack = TEMPLATE_PACKS.find((p) => p.id === templateId);
  if (pack && pack.obligations.length > 0) {
    const draftRows = pack.obligations.map((item) => ({
      workspace_id: workspaceId,
      asset_id: item.companyWide ? null : createdAssetId,
      title: item.title,
      category: item.category,
      authority_name: item.authority_name,
      assigned_to: user.id,
      created_by: user.id,
      status: "draft",
      primary_due_date: null,
      primary_due_type: item.primary_due_type,
      recurrence_mode: item.recurrence_mode,
      recurrence_interval: item.recurrence_interval,
      recurrence_unit: item.recurrence_unit,
    }));

    await supabase.from("obligations").insert(draftRows);
    await supabase.from("activity_logs").insert({
      workspace_id: workspaceId,
      actor_user_id: user.id,
      entity_type: "workspace",
      entity_id: workspaceId,
      action: "template_applied",
      summary: `Added ${draftRows.length} draft placeholders from ${pack.name} starter pack`,
    });
  }

  redirect("/dashboard");
}