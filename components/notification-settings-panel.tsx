"use client";

import { useActionState, useState, useTransition } from "react";
import {
  disconnectTelegram,
  generateTelegramConnectLink,
  sendTestAlert,
  updateNotificationPreferences,
} from "@/app/(app)/settings/actions";

export function NotificationSettingsPanel({
  userEmail,
  workspaceName,
  timezone,
  emailEnabled,
  telegramEnabled,
  telegramConnected,
  telegramUsername,
}: {
  userEmail: string;
  workspaceName: string;
  timezone: string;
  emailEnabled: boolean;
  telegramEnabled: boolean;
  telegramConnected: boolean;
  telegramUsername: string | null;
}) {
  const [prefState, prefAction, prefPending] = useActionState(
    updateNotificationPreferences,
    { error: null, message: null }
  );
  const [testState, testAction, testPending] = useActionState(sendTestAlert, {
    error: null,
    message: null,
  });

  const [connectUrl, setConnectUrl] = useState<string | null>(null);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [isGenerating, startGenerate] = useTransition();

  function handleGenerateLink() {
    setConnectError(null);
    startGenerate(async () => {
      const res = await generateTelegramConnectLink();
      if (res.error) setConnectError(res.error);
      if (res.connectUrl) setConnectUrl(res.connectUrl);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Settings & Notifications
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {workspaceName} • Time zone: {timezone} • Daily reminder check runs at 09:00 Maldives time (04:00 UTC).
        </p>
      </div>

      {/* Telegram Connect Card */}
      <section
        className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Telegram Alerts
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Receive instant upcoming and overdue deadline alerts directly in Telegram.
            </p>
          </div>
          <span
            className="rounded border px-2.5 py-0.5 text-xs font-semibold"
            style={
              telegramConnected
                ? {
                    backgroundColor: "var(--ok-bg)",
                    color: "var(--ok-text)",
                    borderColor: "var(--ok-border)",
                  }
                : {
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-secondary)",
                    borderColor: "var(--border-subtle)",
                  }
            }
          >
            {telegramConnected
              ? `Connected${telegramUsername ? ` (@${telegramUsername})` : ""}`
              : "Not Connected"}
          </span>
        </div>

        {connectError && (
          <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
            {connectError}
          </div>
        )}

        {!telegramConnected ? (
          <div className="space-y-3">
            {!connectUrl ? (
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateLink}
                className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60"
              >
                {isGenerating ? "Generating secure link..." : "Connect Telegram Account"}
              </button>
            ) : (
              <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">
                  Step 1: Click below to open Telegram and tap <strong>Start</strong>. Step 2: Return here and refresh the page.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={connectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
                  >
                    Open Telegram & Tap Start ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
                  >
                    I Tapped Start - Refresh Status
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <form action={testAction}>
              <button
                type="submit"
                disabled={testPending}
                className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60"
              >
                {testPending ? "Sending..." : "Send Test Alert"}
              </button>
            </form>

            <form action={disconnectTelegram}>
              <button
                type="submit"
                className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs font-medium text-[var(--danger-text)] hover:opacity-90"
              >
                Disconnect Telegram
              </button>
            </form>
          </div>
        )}

        {testState.message && (
          <div className="rounded-lg border border-[var(--ok-border)] bg-[var(--ok-bg)] p-3 text-xs text-[var(--ok-text)]">
            {testState.message}
          </div>
        )}
        {testState.error && (
          <div className="rounded-lg border border-[var(--warn-border)] bg-[var(--warn-bg)] p-3 text-xs text-[var(--warn-text)]">
            {testState.error}
          </div>
        )}
      </section>

      {/* Channel Preferences Form */}
      <form
        action={prefAction}
        className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          My Alert Channels
        </h2>

        {prefState.message && (
          <div className="rounded-lg border border-[var(--ok-border)] bg-[var(--ok-bg)] p-3 text-xs text-[var(--ok-text)]">
            {prefState.message}
          </div>
        )}
        {prefState.error && (
          <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
            {prefState.error}
          </div>
        )}

        <label className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 text-sm">
          <div>
            <p className="font-medium text-[var(--text-primary)]">Email Reminders</p>
            <p className="text-xs text-[var(--text-secondary)]">Delivered to {userEmail}</p>
          </div>
          <input type="checkbox" name="email_enabled" defaultChecked={emailEnabled} />
        </label>

        <label className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 text-sm">
          <div>
            <p className="font-medium text-[var(--text-primary)]">Telegram Reminders</p>
            <p className="text-xs text-[var(--text-secondary)]">
              {telegramConnected
                ? "Active on your connected Telegram account"
                : "Connect Telegram above to receive alerts"}
            </p>
          </div>
          <input
            type="checkbox"
            name="telegram_enabled"
            defaultChecked={telegramEnabled}
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={prefPending}
            className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60"
          >
            {prefPending ? "Saving..." : "Save Preferences"}
          </button>
        </div>
      </form>
    </div>
  );
}
