import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { NotificationSettingsPanel } from "@/components/notification-settings-panel";

async function SettingsLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("user_notification_settings")
    .select("email_enabled, telegram_enabled, telegram_chat_id, telegram_username")
    .eq("user_id", ctx.user.id)
    .single();

  return (
    <NotificationSettingsPanel
      userEmail={ctx.user.email}
      workspaceName={ctx.workspace.name}
      timezone={ctx.workspace.timezone}
      emailEnabled={settings?.email_enabled ?? true}
      telegramEnabled={settings?.telegram_enabled ?? false}
      telegramConnected={Boolean(settings?.telegram_chat_id)}
      telegramUsername={settings?.telegram_username ?? null}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-[var(--text-secondary)]">Loading settings...</p>}
    >
      <SettingsLoader />
    </Suspense>
  );
}