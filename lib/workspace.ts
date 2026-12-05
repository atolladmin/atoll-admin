import { createClient } from "@/lib/supabase/server";

export type WorkspaceSummary = {
  id: string;
  name: string;
  timezone: string;
  industry_template: string;
  plan_tier: string;
  max_active_obligations: number;
  max_assets: number;
  max_users: number;
  ics_feed_token: string;
};

export type WorkspaceContext = {
  user: { id: string; email: string };
  workspace: WorkspaceSummary | null;
  role: "owner" | "admin" | "viewer" | null;
};

export async function getActiveWorkspaceContext(): Promise<WorkspaceContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: memberships } = await supabase
    .from("memberships")
    .select("workspace_id, role")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1);

  const membership = memberships?.[0];
  if (!membership) {
    return {
      user: { id: user.id, email: user.email ?? "" },
      workspace: null,
      role: null,
    };
  }

  const { data: workspace } = await supabase
    .from("workspaces")
    .select(
      "id, name, timezone, industry_template, plan_tier, max_active_obligations, max_assets, max_users, ics_feed_token"
    )
    .eq("id", membership.workspace_id)
    .single();

  return {
    user: { id: user.id, email: user.email ?? "" },
    workspace: (workspace as WorkspaceSummary | null) ?? null,
    role: membership.role as "owner" | "admin" | "viewer",
  };
}