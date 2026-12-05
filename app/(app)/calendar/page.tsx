export default function CalendarPage() {
  return (
    <div
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6"
      style={{ boxShadow: "var(--card-shadow)" }}
    >
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Calendar</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        Monthly deadline view, Google Calendar sync, and your private .ics feed arrive in Milestone 4.7.
      </p>
    </div>
  );
}