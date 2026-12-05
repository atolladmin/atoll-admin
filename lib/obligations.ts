import { createClient } from "@/lib/supabase/server";

export const OBLIGATION_CATEGORIES = [
  "Operating Licence",
  "Vessel Safety & Certs",
  "Insurance",
  "Leases & Contracts",
  "Safety & Inspections",
  "Staff Permits",
  "Equipment Servicing",
  "Tax & Admin",
  "Subscriptions",
  "General",
];

export const DUE_TYPE_LABELS: Record<string, string> = {
  expiry: "Expiry Date",
  renewal: "Renewal Date",
  notice_deadline: "Cancellation / Notice Deadline",
  inspection: "Inspection / Review Date",
  payment: "Payment Due Date",
  other: "Other Deadline",
};

export const REMINDER_DAY_OPTIONS = [
  { value: 90, label: "90 days before" },
  { value: 60, label: "60 days before" },
  { value: 30, label: "30 days before" },
  { value: 14, label: "14 days before" },
  { value: 7, label: "7 days before" },
  { value: 0, label: "On due date" },
];

export const CURRENCY_OPTIONS = ["USD", "MVR", "MYR", "GBP", "EUR", "SGD"];

export type AssetOption = {
  id: string;
  name: string;
  asset_type: string;
  status: string;
};

export type MemberOption = {
  userId: string;
  fullName: string;
  email: string;
  role: string;
};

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