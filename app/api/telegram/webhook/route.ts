import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function replyTelegram(chatId: string, text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
    signal: AbortSignal.timeout(10000),
  });
}

export async function POST(request: Request) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const providedSecret = request.headers.get("x-telegram-bot-api-secret-token");

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const update = await request.json();
    const message = update?.message;
    const text = String(message?.text ?? "").trim();
    const chatId = message?.chat?.id ? String(message.chat.id) : null;
    const username = message?.from?.username ? String(message.from.username) : null;

    if (!chatId || !text.startsWith("/start")) {
      return NextResponse.json({ ok: true });
    }

    const parts = text.split(/\s+/);
    const connectToken = parts[1]?.trim();

    if (!connectToken) {
      await replyTelegram(
        chatId,
        "Welcome to Atoll Admin. To link your account, open Settings -> Notifications inside Atoll Admin and tap Connect Telegram."
      );
      return NextResponse.json({ ok: true });
    }

    const admin = createAdminClient();
    const { data: setting } = await admin
      .from("user_notification_settings")
      .select("user_id, telegram_token_expires_at")
      .eq("telegram_connect_token", connectToken)
      .single();

    if (!setting) {
      await replyTelegram(
        chatId,
        "This connection link is invalid or already used. Please generate a fresh link from Atoll Admin Settings."
      );
      return NextResponse.json({ ok: true });
    }

    if (
      setting.telegram_token_expires_at &&
      new Date(setting.telegram_token_expires_at).getTime() < Date.now()
    ) {
      await replyTelegram(
        chatId,
        "This connection link has expired. Please return to Atoll Admin Settings and click Connect Telegram again."
      );
      return NextResponse.json({ ok: true });
    }

    await admin
      .from("user_notification_settings")
      .update({
        telegram_chat_id: chatId,
        telegram_username: username,
        telegram_enabled: true,
        telegram_connect_token: null,
        telegram_token_expires_at: null,
      })
      .eq("user_id", setting.user_id);

    await replyTelegram(
      chatId,
      "Connected! You will now receive Atoll Admin obligation reminders here. Return to Settings to send a test alert."
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}