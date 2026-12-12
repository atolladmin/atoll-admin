import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { daysUntilDate, formatDateShort, getTodayInTimezone } from "@/lib/dates";

type WorkspaceRow = { id: string; name: string; timezone: string };
type AssetRow = { id: string; name: string };
type ProfileRow = { id: string; email: string; full_name: string };
type MemberRow = { workspace_id: string; user_id: string; role: string };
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
  escalation_user_id: string | null;
  primary_due_date: string | null;
  notice_deadline: string | null;
  current_cycle_number: number;
  reminder_days_before: number[];
  overdue_reminder_days: number[];
  reminders_paused: boolean;
  notify_email: boolean;
  notify_telegram: boolean;
};

async function deliverChannelMessage(params: {
  channel: "email" | "telegram";
  resendKey?: string;
  fromEmail: string;
  telegramToken?: string;
  recipientEmail?: string;
  telegramChatId?: string | null;
  subject: string;
  text: string;
}): Promise<{ ok: boolean; providerId: string | null; errorMessage: string | null }> {
  try {
    if (params.channel === "email") {
      if (!params.resendKey || !params.recipientEmail) {
        return { ok: false, providerId: null, errorMessage: "Missing email configuration" };
      }
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${params.resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: params.fromEmail,
          to: [params.recipientEmail],
          subject: params.subject,
          text: params.text,
        }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await res.json();
      return {
        ok: res.ok,
        providerId: data?.id ?? null,
        errorMessage: res.ok ? null : data?.message ?? `Resend HTTP ${res.status}`,
      };
    }

    if (!params.telegramToken || !params.telegramChatId) {
      return { ok: false, providerId: null, errorMessage: "Missing Telegram configuration" };
    }
    const res = await fetch(`https://api.telegram.org/bot${params.telegramToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: params.telegramChatId,
        text: params.text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json();
    const ok = res.ok && Boolean(data?.ok);
    return {
      ok,
      providerId: data?.result?.message_id ? String(data.result.message_id) : null,
      errorMessage: ok ? null : data?.description ?? `Telegram HTTP ${res.status}`,
    };
  } catch (err) {
    return { ok: false, providerId: null, errorMessage: String(err) };
  }
}

export async function GET(request: Request) {
  const cronSecret = (process.env.CRON_SECRET ?? "").trim().replace(/^["']|["']$/g, "");
  const authHeader = (request.headers.get("authorization") ?? "").trim();
  const providedToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!cronSecret || providedToken !== cronSecret) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const forceDigest = url.searchParams.get("runDigest") === "1";

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "Atoll Admin <onboarding@resend.dev>";
  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim();

  const rawAppUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : "https://atoll-admin.vercel.app");
  const appUrl = rawAppUrl.replace(/\/$/, "");

  const admin = createAdminClient();

  const [wsRes, assetRes, profRes, setRes, memRes, obRes] = await Promise.all([
    admin.from("workspaces").select("id, name, timezone"),
    admin.from("assets").select("id, name"),
    admin.from("profiles").select("id, email, full_name"),
    admin
      .from("user_notification_settings")
      .select("user_id, email_enabled, telegram_enabled, telegram_chat_id"),
    admin.from("memberships").select("workspace_id, user_id, role"),
    admin
      .from("obligations")
      .select(
        "id, workspace_id, asset_id, title, assigned_to, escalation_user_id, primary_due_date, notice_deadline, current_cycle_number, reminder_days_before, overdue_reminder_days, reminders_paused, notify_email, notify_telegram"
      )
      .eq("status", "active"),
  ]);

  const workspaces = (wsRes.data ?? []) as WorkspaceRow[];
  const wsMap = new Map(workspaces.map((w) => [w.id, w]));
  const assetMap = new Map(((assetRes.data ?? []) as AssetRow[]).map((a) => [a.id, a.name]));
  const profMap = new Map(((profRes.data ?? []) as ProfileRow[]).map((p) => [p.id, p]));
  const setMap = new Map(((setRes.data ?? []) as SettingRow[]).map((s) => [s.user_id, s]));
  const memberships = (memRes.data ?? []) as MemberRow[];
  const obligations = (obRes.data ?? []) as ObligationRow[];

  // Map workspace_id -> owner/admin user IDs for escalation and monthly executive digests
  const wsAdminIdsMap = new Map<string, string[]>();
  for (const m of memberships) {
    if (m.role !== "owner" && m.role !== "admin") continue;
    const list = wsAdminIdsMap.get(m.workspace_id) ?? [];
    if (!list.includes(m.user_id)) list.push(m.user_id);
    wsAdminIdsMap.set(m.workspace_id, list);
  }

  let checked = 0;
  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const ob of obligations) {
    if (ob.reminders_paused || !ob.primary_due_date) continue;
    checked++;

    const ws = wsMap.get(ob.workspace_id);
    if (!ws) continue;

    const today = getTodayInTimezone(ws.timezone);
    const assetName = ob.asset_id ? assetMap.get(ob.asset_id) ?? "Asset" : "Company-Wide";
    const detailUrl = `${appUrl}/obligations/${ob.id}`;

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
      const overdueDays = Math.abs(daysLeft);
      const configuredOverdue = ob.overdue_reminder_days ?? [];
      // Match configured overdue offsets, plus repeat every 7 days after 14 days overdue so items never go silent
      const isOverdueMatch =
        daysLeft < 0 &&
        (configuredOverdue.includes(overdueDays) ||
          (configuredOverdue.length > 0 && overdueDays >= 14 && overdueDays % 7 === 0));

      if (!isUpcomingMatch && !isOverdueMatch) continue;

      const recipients: { userId: string; isEscalation: boolean }[] = [];
      if (ob.assigned_to) {
        recipients.push({ userId: ob.assigned_to, isEscalation: false });
      }

      if (isOverdueMatch) {
        const escalationTargets = ob.escalation_user_id
          ? [ob.escalation_user_id]
          : wsAdminIdsMap.get(ob.workspace_id) ?? [];

        for (const uid of escalationTargets) {
          if (!recipients.some((r) => r.userId === uid)) {
            recipients.push({ userId: uid, isEscalation: true });
          }
        }
      }

      for (const recipient of recipients) {
        const prof = profMap.get(recipient.userId);
        const settings = setMap.get(recipient.userId);
        if (!prof || !settings) continue;

        const urgencyLabel =
          daysLeft < 0
            ? recipient.isEscalation
              ? `OVERDUE ESCALATION (${overdueDays} days past due)`
              : `OVERDUE by ${overdueDays} days`
            : daysLeft === 0
            ? "DUE TODAY"
            : `Due in ${daysLeft} days`;

        const triggerLabel =
          trig.type === "notice_deadline" ? "Cancellation / Notice Deadline" : "Primary Due Date";

        const messageText =
          `Atoll Admin - ${urgencyLabel}\n` +
          `Obligation: ${ob.title}\n` +
          `Workspace: ${ws.name}\n` +
          `Asset: ${assetName}\n` +
          `${triggerLabel}: ${formatDateShort(trig.date)}\n` +
          `Open record: ${detailUrl}`;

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
          const idempotencyKey = `${ob.id}:c${ob.current_cycle_number}:${trig.type}:${daysLeft}:${channel}:${recipient.userId}`;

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

          const result = await deliverChannelMessage({
            channel,
            resendKey,
            fromEmail,
            telegramToken,
            recipientEmail: prof.email,
            telegramChatId: settings.telegram_chat_id,
            subject: `[${urgencyLabel}] ${ob.title} (${assetName})`,
            text: messageText,
          });

          await admin.from("notification_logs").insert({
            workspace_id: ob.workspace_id,
            obligation_id: ob.id,
            cycle_number: ob.current_cycle_number,
            recipient_user_id: recipient.userId,
            recipient_address: recipientAddress,
            channel,
            trigger_type: recipient.isEscalation ? `${trig.type}_escalation` : trig.type,
            offset_days: daysLeft,
            idempotency_key: idempotencyKey,
            status: result.ok ? "sent" : "failed",
            provider_message_id: result.providerId,
            error_message: result.errorMessage,
            sent_at: result.ok ? new Date().toISOString() : null,
          });

          if (result.ok) sent++;
          else failed++;
        }
      }
    }
  }

  // Monthly Executive Digest (runs on 1st of month in workspace timezone, or when ?runDigest=1)
  let digestSent = 0;
  let digestSkipped = 0;
  let digestFailed = 0;

  for (const ws of workspaces) {
    const today = getTodayInTimezone(ws.timezone);
    if (!forceDigest && !today.endsWith("-01")) continue;

    const digestMonth = today.slice(0, 7);
    const wsObs = obligations.filter((o) => o.workspace_id === ws.id);
    if (wsObs.length === 0) continue;

    const overdueItems: { title: string; date: string; days: number }[] = [];
    const upcoming30: { title: string; date: string; days: number }[] = [];

    for (const ob of wsObs) {
      if (!ob.primary_due_date) continue;
      const d = daysUntilDate(ob.primary_due_date, today);
      if (d < 0) {
        overdueItems.push({ title: ob.title, date: ob.primary_due_date, days: Math.abs(d) });
      } else if (d <= 30) {
        upcoming30.push({ title: ob.title, date: ob.primary_due_date, days: d });
      }
    }

    overdueItems.sort((a, b) => b.days - a.days);
    upcoming30.sort((a, b) => a.days - b.days);

    const lines = [
      `Atoll Admin - Monthly Executive Digest (${digestMonth})`,
      `Workspace: ${ws.name}`,
      `Active Obligations: ${wsObs.length}`,
      `Overdue: ${overdueItems.length}`,
      `Due in Next 30 Days: ${upcoming30.length}`,
    ];

    if (overdueItems.length > 0) {
      lines.push("", "Overdue items:");
      for (const item of overdueItems.slice(0, 5)) {
        lines.push(`- ${item.title} (${item.days}d overdue, due ${formatDateShort(item.date)})`);
      }
    }

    if (upcoming30.length > 0) {
      lines.push("", "Upcoming within 30 days:");
      for (const item of upcoming30.slice(0, 5)) {
        lines.push(`- ${item.title} (in ${item.days}d, due ${formatDateShort(item.date)})`);
      }
    }

    lines.push("", `Open Dashboard: ${appUrl}/dashboard`);
    const digestText = lines.join("\n");

    const adminUserIds = wsAdminIdsMap.get(ws.id) ?? [];
    for (const userId of adminUserIds) {
      const prof = profMap.get(userId);
      const settings = setMap.get(userId);
      if (!prof || !settings) continue;

      const channels: ("email" | "telegram")[] = [];
      if (settings.email_enabled && prof.email && resendKey) channels.push("email");
      if (settings.telegram_enabled && settings.telegram_chat_id && telegramToken) {
        channels.push("telegram");
      }

      for (const channel of channels) {
        const { error: reserveErr } = await admin.from("workspace_digest_logs").insert({
          workspace_id: ws.id,
          user_id: userId,
          digest_month: digestMonth,
          channel,
          status: "pending",
        });

        if (reserveErr) {
          digestSkipped++;
          continue;
        }

        const result = await deliverChannelMessage({
          channel,
          resendKey,
          fromEmail,
          telegramToken,
          recipientEmail: prof.email,
          telegramChatId: settings.telegram_chat_id,
          subject: `[Monthly Digest ${digestMonth}] ${ws.name}: ${overdueItems.length} overdue, ${upcoming30.length} due in 30d`,
          text: digestText,
        });

        await admin
          .from("workspace_digest_logs")
          .update({
            status: result.ok ? "sent" : "failed",
            error_message: result.errorMessage,
          })
          .eq("workspace_id", ws.id)
          .eq("user_id", userId)
          .eq("digest_month", digestMonth)
          .eq("channel", channel);

        if (result.ok) digestSent++;
        else digestFailed++;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    checked,
    sent,
    skipped,
    failed,
    digest: { sent: digestSent, skipped: digestSkipped, failed: digestFailed },
  });
}