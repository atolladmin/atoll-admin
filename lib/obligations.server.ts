import { createClient } from "@/lib/supabase/server";
import type { AssetOption, MemberOption } from "@/lib/obligations";

export async function getWorkspaceAssetsAndMembers(workspaceId: string): Promise<{
  assets: AssetOption[];
  members: MemberOption[];
}> {
  const supabase = await createClient();

  const [assetsRes, membershipsRes] = await Promise.all([
    supabase
      .from("assets")
      .select("id, name, asset_type, status")
      .eq("workspace_id", workspaceId)
      .order("name", { ascending: true }),
    supabase
      .from("memberships")
      .select("user_id, role")
      .eq("workspace_id", workspaceId),
  ]);

  const memberships = (membershipsRes.data ?? []) as {
    user_id: string;
    role: string;
  }[];
  const userIds = memberships.map((m) => m.user_id);

  let profileMap = new Map<string, { full_name: string; email: string }>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", userIds);

    profileMap = new Map(
      ((profiles ?? []) as { id: string; full_name: string; email: string }[]).map(
        (p) => [p.id, { full_name: p.full_name, email: p.email }]
      )
    );
  }

  const members: MemberOption[] = memberships.map((m) => {
    const prof = profileMap.get(m.user_id);
    return {
      userId: m.user_id,
      fullName: prof?.full_name || prof?.email || "Team Member",
      email: prof?.email || "",
      role: m.role,
    };
  });

  return {
    assets: (assetsRes.data ?? []) as AssetOption[],
    members,
  };
}