export default function SettingsPage() {
  return (
    <div
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6"
      style={{ boxShadow: "var(--card-shadow)" }}
    >
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Settings & Notifications</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Telegram 2-click connect, Email alert toggles, and Google Calendar setup arrive in Milestones 4.6–4.7.
      </p>
    </div>
  );
}