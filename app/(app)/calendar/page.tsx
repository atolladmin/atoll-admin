import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getTodayInTimezone } from "@/lib/dates";
import { CalendarView, type CalendarEventItem } from "@/components/calendar-view";
import { PageSkeleton } from "@/components/page-skeleton";

async function CalendarLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const admin = createAdminClient();

  const [obRes, assetRes, wsRes] = await Promise.all([
    supabase
      .from("obligations")
      .select("id, asset_id, title, primary_due_date, notice_deadline")
      .eq("workspace_id", ctx.workspace.id)
      .eq("status", "active"),
    supabase
      .from("assets")
      .select("id, name")
      .eq("workspace_id", ctx.workspace.id)
      .order("name", { ascending: true }),
    admin
      .from("workspaces")
      .select("ics_token")
      .eq("id", ctx.workspace.id)
      .single(),
  ]);

  const assets = (assetRes.data ?? []) as { id: string; name: string }[];
  const assetMap = new Map(assets.map((a) => [a.id, a.name]));

  const events: CalendarEventItem[] = [];
  for (const ob of (obRes.data ?? []) as {
    id: string;
    asset_id: string | null;
    title: string;
    primary_due_date: string | null;
    notice_deadline: string | null;
  }[]) {
    const assetName = ob.asset_id ? assetMap.get(ob.asset_id) ?? "Asset" : "Company-Wide";
    if (ob.primary_due_date) {
      events.push({
        id: `due-${ob.id}`,
        obligationId: ob.id,
        title: ob.title,
        assetId: ob.asset_id,
        assetName,
        date: ob.primary_due_date,
        kind: "due",
      });
    }
    if (ob.notice_deadline) {
      events.push({
        id: `notice-${ob.id}`,
        obligationId: ob.id,
        title: ob.title,
        assetId: ob.asset_id,
        assetName,
        date: ob.notice_deadline,
        kind: "notice",
      });
    }
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "https://atoll-admin.vercel.app"
  ).replace(/\/$/, "");
  const icsToken = wsRes.data?.ics_token ?? "";
  const icsUrl = icsToken
    ? `${appUrl}/api/calendar/${icsToken}`
    : "Calendar feed token not configured yet";

  return (
    <CalendarView
      events={events}
      assets={assets}
      today={getTodayInTimezone(ctx.workspace.timezone)}
      icsUrl={icsUrl}
      canManage={ctx.role === "owner" || ctx.role === "admin"}
    />
  );
}

export default function CalendarPage() {
  return (
    <Suspense fallback={<PageSkeleton label="Loading calendar" />}>
      <CalendarLoader />
    </Suspense>
  );
}