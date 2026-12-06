import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { daysUntilDate, formatDateShort, getTodayInTimezone } from "@/lib/dates";

type WorkspaceRow = { id: string; name: string; timezone: string };
type AssetRow = { id: string; name: string };
type ProfileRow = { id: string; email: string; full_name: string };
type SettingRow = {
  user_id: string;
  email_enabled: boolean;
  telegram_enabled: boolean;
  telegram_chat_id: string | null;
};

type ObligationRow = {
  id: string;
  workspace_id: string;
  asset_id: string | null;
  title: string;
  assigned_to: string | null;
  primary_due_date: string | null;
  notice_deadline: string | null;
  current_cycle_number: number;
  reminder_days_before: number[];
  overdue_reminder_days: number[];
  notify_email: boolean;
  notify_telegram: boolean;
};

export async function GET(request: Request) {
  const cronSecret = (process.env.CRON_SECRET ?? "").trim().replace(/^["']|["']$/g, "");
  const authHeader = (request.headers.get("authorization") ?? "").trim();
  const providedToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!cronSecret || providedToken !== cronSecret) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized",
        reason: !cronSecret
          ? "CRON_SECRET is missing in Production env"
          : !providedToken
          ? "Missing Bearer token in Authorization header"
          : "Token mismatch",
        envLen: cronSecret.length,
        providedLen: providedToken.length,
      },
      { status: 401 }
    );
  }

  const resendKey = process.env.RESEND_API_KEY;
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN;
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");

  const admin = createAdminClient();

  const [wsRes, assetRes, profRes, setRes, obRes] = await Promise.all([
    admin.from("workspaces").select("id, name, timezone"),
    admin.from("assets").select("id, name"),
    admin.from("profiles").select("id, email, full_name"),
    admin
      .from("user_notification_settings")
      .select("user_id, email_enabled, telegram_enabled, telegram_chat_id"),
    admin
      .from("obligations")
      .select(
        "id, workspace_id, asset_id, title, assigned_to, primary_due_date, notice_deadline, current_cycle_number, reminder_days_before, overdue_reminder_days, notify_email, notify_telegram"
      )
      .eq("status", "active")
      .eq("reminders_paused", false)
      .not("primary_due_date", "is", null),
  ]);

  const wsMap = new Map(((wsRes.data ?? []) as WorkspaceRow[]).map((w) => [w.id, w]));
  const assetMap = new Map(((assetRes.data ?? []) as AssetRow[]).map((a) => [a.id, a.name]));
  const profMap = new Map(((profRes.data ?? []) as ProfileRow[]).map((p) => [p.id, p]));
  const setMap = new Map(((setRes.data ?? []) as SettingRow[]).map((s) => [s.user_id, s]));
  const obligations = (obRes.data ?? []) as ObligationRow[];

  let checked = 0;
  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const ob of obligations) {
    checked++;
    const ws = wsMap.get(ob.workspace_id);
    if (!ws || !ob.assigned_to) continue;

    const prof = profMap.get(ob.assigned_to);
    const settings = setMap.get(ob.assigned_to);
    if (!prof || !settings) continue;

    const today = getTodayInTimezone(ws.timezone);
    const assetName = ob.asset_id ? assetMap.get(ob.asset_id) ?? "Asset" : "Company-Wide";
    const detailUrl = appUrl ? `${appUrl}/obligations/${ob.id}` : "";

    const triggers: { type: "primary_due" | "notice_deadline"; date: string }[] = [];
    if (ob.primary_due_date) {
      triggers.push({ type: "primary_due", date: ob.primary_due_date });
    }
    if (ob.notice_deadline) {
      triggers.push({ type: "notice_deadline", date: ob.notice_deadline });
    }

    for (const trig of triggers) {
      const daysLeft = daysUntilDate(trig.date, today);
      const isUpcomingMatch = daysLeft >= 0 && ob.reminder_days_before.includes(daysLeft);
      const isOverdueMatch =
        daysLeft < 0 && ob.overdue_reminder_days.includes(Math.abs(daysLeft));

      if (!isUpcomingMatch && !isOverdueMatch) continue;

      const urgencyLabel =
        daysLeft < 0
          ? `OVERDUE by ${Math.abs(daysLeft)} days`
          : daysLeft === 0
          ? "DUE TODAY"
          : `Due in ${daysLeft} days`;

      const triggerLabel =
        trig.type === "notice_deadline" ? "Cancellation / Notice Deadline" : "Primary Due Date";

      const messageText =
        `Atoll Admin — ${urgencyLabel}\n` +
        `Obligation: ${ob.title}\n` +
        `Workspace: ${ws.name}\n` +
        `Asset: ${assetName}\n` +
        `${triggerLabel}: ${formatDateShort(trig.date)}` +
        (detailUrl ? `\nOpen record: ${detailUrl}` : "");

      const channelsToTry: ("email" | "telegram")[] = [];
      if (ob.notify_email && settings.email_enabled && prof.email && resendKey) {
        channelsToTry.push("email");
      }
      if (
        ob.notify_telegram &&
        settings.telegram_enabled &&
        settings.telegram_chat_id &&
        telegramToken
      ) {
        channelsToTry.push("telegram");
      }

      for (const channel of channelsToTry) {
        const idempotencyKey = `${ob.id}:c${ob.current_cycle_number}:${trig.type}:${daysLeft}:${channel}:${ob.assigned_to}`;

        const { data: existingLog } = await admin
          .from("notification_logs")
          .select("id")
          .eq("idempotency_key", idempotencyKey)
          .maybeSingle();

        if (existingLog) {
          skipped++;
          continue;
        }

        const recipientAddress =
          channel === "email" ? prof.email : settings.telegram_chat_id!;

        let ok = false;
        let providerId: string | null = null;
        let errorMessage: string | null = null;

        try {
          if (channel === "email") {
            const res = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${resendKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                from: process.env.RESEND_FROM_EMAIL?.trim() || "Atoll Admin <onboarding@resend.dev>",
                to: [prof.email],
                subject: `[${urgencyLabel}] ${ob.title} (${assetName})`,
                text: messageText,
              }),
              signal: AbortSignal.timeout(10000),
            });
            const data = await res.json();
            ok = res.ok;
            providerId = data?.id ?? null;
            if (!ok) errorMessage = data?.message ?? `Resend HTTP ${res.status}`;
          } else {
            const res = await fetch(
              `https://api.telegram.org/bot${telegramToken}/sendMessage`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  chat_id: settings.telegram_chat_id,
                  text: messageText,
                }),
                signal: AbortSignal.timeout(10000),
              }
            );
            const data = await res.json();
            ok = res.ok && Boolean(data?.ok);
            providerId = data?.result?.message_id ? String(data.result.message_id) : null;
            if (!ok) errorMessage = data?.description ?? `Telegram HTTP ${res.status}`;
          }
        } catch (err) {
          ok = false;
          errorMessage = String(err);
        }

        await admin.from("notification_logs").insert({
          workspace_id: ob.workspace_id,
          obligation_id: ob.id,
          cycle_number: ob.current_cycle_number,
          recipient_user_id: ob.assigned_to,
          recipient_address: recipientAddress,
          channel,
          trigger_type: trig.type,
          offset_days: daysLeft,
          idempotency_key: idempotencyKey,
          status: ok ? "sent" : "failed",
          provider_message_id: providerId,
          error_message: errorMessage,
          sent_at: ok ? new Date().toISOString() : null,
        });

        if (ok) sent++;
        else failed++;
      }
    }
  }

  return NextResponse.json({ ok: true, checked, sent, skipped, failed });
}