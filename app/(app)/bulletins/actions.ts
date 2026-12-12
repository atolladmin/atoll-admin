"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { runBulletinSweep, type BulletinLanguageFilter } from "@/lib/bulletins";

export async function saveBulletinSubscription(input: {
  sourceId: string;
  enabled: boolean;
  notifyTelegram: boolean;
  notifyEmail: boolean;
  languageFilter: BulletinLanguageFilter;
}): Promise<{ error: string | null }> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can update watchlist subscriptions." };
  }

  const validLang: BulletinLanguageFilter =
    input.languageFilter === "english" || input.languageFilter === "dhivehi"
      ? input.languageFilter
      : "all";

  const admin = createAdminClient();
  const { error } = await admin.from("workspace_bulletin_subscriptions").upsert(
    {
      workspace_id: ctx.workspace.id,
      source_id: input.sourceId,
      enabled: input.enabled,
      notify_telegram: input.notifyTelegram,
      notify_email: input.notifyEmail,
      language_filter: validLang,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "workspace_id,source_id" }
  );

  if (error) return { error: error.message };

  revalidatePath("/bulletins");
  return { error: null };
}

export async function runManualBulletinCheck(): Promise<{
  error: string | null;
  message?: string | null;
}> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can trigger a manual portal check." };
  }

  const admin = createAdminClient();
  const { data: latest } = await admin
    .from("bulletin_sources")
    .select("last_checked_at")
    .not("last_checked_at", "is", null)
    .order("last_checked_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latest?.last_checked_at) {
    const elapsedMs = Date.now() - new Date(latest.last_checked_at).getTime();
    if (elapsedMs < 2 * 60 * 1000) {
      return {
        error: "Official portals were checked less than 2 minutes ago. Please wait briefly before checking again.",
      };
    }
  }

  const summary = await runBulletinSweep({ notify: true });
  revalidatePath("/bulletins");

  const okCount = summary.sourceResults.filter((r) => r.status === "ok").length;
  return {
    error: null,
    message: `Checked ${summary.sourcesChecked} portals (${okCount} reachable). New bulletins recorded: ${summary.newBulletins}. Alerts sent: ${summary.alertsSent}.`,
  };
}