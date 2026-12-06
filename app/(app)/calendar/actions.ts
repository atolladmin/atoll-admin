"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";

export async function regenerateCalendarFeedToken(): Promise<{ error: string | null }> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can reset the calendar feed link." };
  }

  const nextToken = crypto.randomBytes(16).toString("hex");
  const admin = createAdminClient();
  const { error } = await admin
    .from("workspaces")
    .update({ ics_token: nextToken })
    .eq("id", ctx.workspace.id);

  if (error) return { error: error.message };

  await admin.from("activity_logs").insert({
    workspace_id: ctx.workspace.id,
    actor_user_id: ctx.user.id,
    entity_type: "workspace",
    entity_id: ctx.workspace.id,
    action: "calendar_token_rotated",
    summary: "Regenerated private .ics calendar subscription link",
  });

  revalidatePath("/calendar");
  return { error: null };
}