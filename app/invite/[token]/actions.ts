"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function acceptWorkspaceInvitation(token: string): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Please sign in first to accept this invitation." };
  }

  const admin = createAdminClient();
  const { data: invite } = await admin
    .from("workspace_invitations")
    .select("id, workspace_id, email, role, status, expires_at")
    .eq("token", token)
    .maybeSingle();

  if (!invite || invite.status !== "pending") {
    return { error: "This invitation is invalid or has already been used." };
  }

  if (new Date(invite.expires_at).getTime() < Date.now()) {
    return { error: "This invitation has expired. Ask your workspace admin for a new link." };
  }

  const { error: memberError } = await admin
    .from("memberships")
    .upsert(
      {
        workspace_id: invite.workspace_id,
        user_id: user.id,
        role: invite.role,
      },
      { onConflict: "workspace_id,user_id" }
    );

  if (memberError) return { error: memberError.message };

  await admin
    .from("workspace_invitations")
    .update({ status: "accepted" })
    .eq("id", invite.id);

  await admin.from("activity_logs").insert({
    workspace_id: invite.workspace_id,
    actor_user_id: user.id,
    entity_type: "membership",
    entity_id: user.id,
    action: "invite_accepted",
    summary: `${user.email ?? "Teammate"} joined workspace as ${invite.role}`,
  });

  redirect("/dashboard");
}