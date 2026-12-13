import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getWorkspaceAssetsAndMembers } from "@/lib/obligations.server";
import { TeamManager, type PendingInviteItem } from "@/components/team-manager";
import { PageSkeleton } from "@/components/page-skeleton";

async function TeamLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const admin = createAdminClient();
  const [lookup, invRes] = await Promise.all([
    getWorkspaceAssetsAndMembers(ctx.workspace.id),
    admin
      .from("workspace_invitations")
      .select("id, email, role, token, expires_at")
      .eq("workspace_id", ctx.workspace.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
  ]);

  const pendingInvites: PendingInviteItem[] = (
    (invRes.data ?? []) as {
      id: string;
      email: string;
      role: string;
      token: string;
      expires_at: string;
    }[]
  ).map((i) => ({
    id: i.id,
    email: i.email,
    role: i.role,
    token: i.token,
    expiresAt: i.expires_at,
  }));

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "https://atoll-admin.vercel.app"
  ).replace(/\/$/, "");

  return (
    <TeamManager
      workspaceName={ctx.workspace.name}
      currentUserId={ctx.user.id}
      currentUserRole={ctx.role ?? "viewer"}
      members={lookup.members}
      pendingInvites={pendingInvites}
      appUrl={appUrl}
    />
  );
}

export default function TeamPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading team" />}>
      <TeamLoader />
    </Suspense>
  );
}