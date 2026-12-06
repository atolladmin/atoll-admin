"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";

export type InviteActionState = {
  error: string | null;
  message?: string | null;
  inviteUrl?: string | null;
};

export async function inviteTeamMember(
  _prevState: InviteActionState,
  formData: FormData
): Promise<InviteActionState> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can invite team members." };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "viewer").trim();

  if (!email || !email.includes("@")) {
    return { error: "Please enter a valid email address." };
  }
  if (!["owner", "admin", "viewer"].includes(role)) {
    return { error: "Invalid role selected." };
  }
  if (role === "owner" && ctx.role !== "owner") {
    return { error: "Only an existing Owner can invite another Owner." };
  }

  const token = crypto.randomBytes(20).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const admin = createAdminClient();
  const { error } = await admin.from("workspace_invitations").insert({
    workspace_id: ctx.workspace.id,
    email,
    role,
    token,
    status: "pending",
    invited_by: ctx.user.id,
    expires_at: expiresAt,
  });

  if (error) return { error: error.message };

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "https://atoll-admin.vercel.app").replace(/\/$/, "");
  const inviteUrl = `${appUrl}/invite/${token}`;

  let emailNote = "Copy and share the invite link below with your teammate.";
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL?.trim() || "Atoll Admin <onboarding@resend.dev>",
          to: [email],
          subject: `You're invited to join ${ctx.workspace.name} on Atoll Admin`,
          text:
            `You have been invited to join ${ctx.workspace.name} as a ${role}.\n\n` +
            `Accept your invitation (valid for 7 days):\n${inviteUrl}`,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        emailNote = `Invite email sent to ${email}. You can also copy the direct link below.`;
      }
    } catch {
      // Keep invite active even if sandbox email fails
    }
  }

  await admin.from("activity_logs").insert({
    workspace_id: ctx.workspace.id,
    actor_user_id: ctx.user.id,
    entity_type: "workspace",
    entity_id: ctx.workspace.id,
    action: "member_invited",
    summary: `Invited ${email} as ${role}`,
  });

  revalidatePath("/team");
  return {
    error: null,
    inviteUrl,
    message: emailNote,
  };
}

export async function revokeInvitation(inviteId: string): Promise<{ error: string | null }> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can revoke invitations." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("workspace_invitations")
    .update({ status: "revoked" })
    .eq("id", inviteId)
    .eq("workspace_id", ctx.workspace.id);

  if (error) return { error: error.message };

  revalidatePath("/team");
  return { error: null };
}

export async function updateMemberRole(
  targetUserId: string,
  newRole: string
): Promise<{ error: string | null }> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can change roles." };
  }
  if (!["owner", "admin", "viewer"].includes(newRole)) {
    return { error: "Invalid role." };
  }
  if (newRole === "owner" && ctx.role !== "owner") {
    return { error: "Only an Owner can promote a member to Owner." };
  }

  const admin = createAdminClient();
  const { data: members } = await admin
    .from("memberships")
    .select("user_id, role")
    .eq("workspace_id", ctx.workspace.id);

  const list = (members ?? []) as { user_id: string; role: string }[];
  const target = list.find((m) => m.user_id === targetUserId);
  if (!target) return { error: "Member not found." };

  if (target.role === "owner" && ctx.role !== "owner") {
    return { error: "Only an Owner can change another Owner's role." };
  }

  const ownerCount = list.filter((m) => m.role === "owner").length;
  if (target.role === "owner" && newRole !== "owner" && ownerCount <= 1) {
    return { error: "Workspace must keep at least one Owner." };
  }

  const { error } = await admin
    .from("memberships")
    .update({ role: newRole })
    .eq("workspace_id", ctx.workspace.id)
    .eq("user_id", targetUserId);

  if (error) return { error: error.message };

  await admin.from("activity_logs").insert({
    workspace_id: ctx.workspace.id,
    actor_user_id: ctx.user.id,
    entity_type: "membership",
    entity_id: targetUserId,
    action: "role_updated",
    summary: `Changed a member's role to ${newRole}`,
  });

  revalidatePath("/team");
  return { error: null };
}

export async function removeMember(targetUserId: string): Promise<{ error: string | null }> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can remove members." };
  }
  if (targetUserId === ctx.user.id) {
    return { error: "You cannot remove yourself from the workspace." };
  }

  const admin = createAdminClient();
  const { data: members } = await admin
    .from("memberships")
    .select("user_id, role")
    .eq("workspace_id", ctx.workspace.id);

  const list = (members ?? []) as { user_id: string; role: string }[];
  const target = list.find((m) => m.user_id === targetUserId);
  if (!target) return { error: "Member not found." };

  if (target.role === "owner" && ctx.role !== "owner") {
    return { error: "Only an Owner can remove another Owner." };
  }

  const ownerCount = list.filter((m) => m.role === "owner").length;
  if (target.role === "owner" && ownerCount <= 1) {
    return { error: "Workspace must keep at least one Owner." };
  }

  const { error } = await admin
    .from("memberships")
    .delete()
    .eq("workspace_id", ctx.workspace.id)
    .eq("user_id", targetUserId);

  if (error) return { error: error.message };

  await admin.from("activity_logs").insert({
    workspace_id: ctx.workspace.id,
    actor_user_id: ctx.user.id,
    entity_type: "membership",
    entity_id: targetUserId,
    action: "member_removed",
    summary: "Removed a team member from the workspace",
  });

  revalidatePath("/team");
  return { error: null };
}