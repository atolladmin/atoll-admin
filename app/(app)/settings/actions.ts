"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";

export type SettingsActionState = {
  error: string | null;
  message?: string | null;
  connectUrl?: string | null;
};

function describeKeyAndHost(): string {
  const rawKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  const rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  let host = "missing-url";
  try {
    host = new URL(rawUrl).host;
  } catch {
    host = "invalid-url";
  }
  let keyType = "missing";
  if (rawKey.startsWith("sb_secret_")) {
    keyType = "sb_secret";
  } else if (rawKey.startsWith("sb_publishable_")) {
    keyType = "sb_publishable (WRONG - use sb_secret_)";
  } else if (rawKey.startsWith("eyJ")) {
    try {
      const payload = JSON.parse(
        Buffer.from(rawKey.split(".")[1] ?? "", "base64url").toString("utf8")
      );
      keyType = `legacy_jwt(role=${payload?.role ?? "unknown"})`;
    } catch {
      keyType = "legacy_jwt(unreadable)";
    }
  } else if (rawKey.length > 0) {
    keyType = `other(len=${rawKey.length})`;
  }
  return `[host=${host}, keyType=${keyType}]`;
}

export async function updateNotificationPreferences(
  _prevState: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };

  const emailEnabled = formData.get("email_enabled") === "on";
  const telegramEnabled = formData.get("telegram_enabled") === "on";

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("user_notification_settings")
      .upsert(
        {
          user_id: ctx.user.id,
          email_enabled: emailEnabled,
          telegram_enabled: telegramEnabled,
        },
        { onConflict: "user_id" }
      );

    if (error) return { error: error.message };
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  }

  revalidatePath("/settings");
  return { error: null, message: "Notification preferences saved." };
}

export async function generateTelegramConnectLink(): Promise<SettingsActionState> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };

  const botUsername = (process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "").replace(/^@/, "");
  if (!botUsername) {
    return {
      error: "NEXT_PUBLIC_TELEGRAM_BOT_USERNAME is not configured yet in environment variables.",
    };
  }

  const token = crypto.randomBytes(16).toString("hex");
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("user_notification_settings")
      .upsert(
        {
          user_id: ctx.user.id,
          telegram_connect_token: token,
          telegram_token_expires_at: expiresAt,
        },
        { onConflict: "user_id" }
      );

    if (error) {
      return { error: `Database error saving connect token: ${error.message} ${describeKeyAndHost()}` };
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  }

  const connectUrl = `https://t.me/${botUsername}?start=${token}`;
  revalidatePath("/settings");
  return {
    error: null,
    connectUrl,
    message: "Connection link ready (expires in 15 minutes). Click Open Telegram below and tap Start.",
  };
}

export async function disconnectTelegram(): Promise<void> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return;

  const supabase = await createClient();
  await supabase
    .from("user_notification_settings")
    .update({
      telegram_enabled: false,
      telegram_chat_id: null,
      telegram_username: null,
      telegram_connect_token: null,
      telegram_token_expires_at: null,
    })
    .eq("user_id", ctx.user.id);

  revalidatePath("/settings");
}

export async function sendTestAlert(
  _prevState: SettingsActionState
): Promise<SettingsActionState> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };

  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("user_notification_settings")
    .select("email_enabled, telegram_enabled, telegram_chat_id")
    .eq("user_id", ctx.user.id)
    .maybeSingle();

  if (!settings) return { error: "Notification settings not found." };

  const results: string[] = [];
  const errors: string[] = [];
  const messageText =
    `Atoll Admin — Test Alert\n` +
    `Workspace: ${ctx.workspace.name}\n` +
    `Your notification channel is connected and working.`;

  if (settings.telegram_enabled && settings.telegram_chat_id) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      errors.push("Telegram: TELEGRAM_BOT_TOKEN missing.");
    } else {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: settings.telegram_chat_id,
          text: messageText,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await res.json();
      if (res.ok && data?.ok) results.push("Telegram alert sent");
      else errors.push(`Telegram failed: ${data?.description ?? res.status}`);
    }
  }

  if (settings.email_enabled && ctx.user.email) {
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      errors.push("Email: RESEND_API_KEY missing.");
    } else {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Atoll Admin <onboarding@resend.dev>",
          to: [ctx.user.email],
          subject: `Test Alert — ${ctx.workspace.name}`,
          text: messageText,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await res.json();
      if (res.ok) results.push(`Email sent to ${ctx.user.email}`);
      else errors.push(`Email skipped/failed: ${data?.message ?? res.status}`);
    }
  }

  if (results.length === 0 && errors.length === 0) {
    return { error: "Enable Email or connect Telegram first to send a test alert." };
  }

  return {
    error: errors.length > 0 ? errors.join(" | ") : null,
    message: results.length > 0 ? results.join(" • ") : null,
  };
}