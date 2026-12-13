"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { daysUntilDate, formatDateShort } from "@/lib/dates";
import { regenerateCalendarFeedToken } from "@/app/(app)/calendar/actions";

export type CalendarEventItem = {
  id: string;
  obligationId: string;
  title: string;
  assetId: string | null;
  assetName: string;
  date: string; // YYYY-MM-DD
  kind: "due" | "notice";
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView({
  events,
  assets,
  today,
  icsUrl,
  canManage,
}: {
  events: CalendarEventItem[];
  assets: { id: string; name: string }[];
  today: string;
  icsUrl: string;
  canManage: boolean;
}) {
  const [initYear, initMonth] = today.split("-").map(Number);
  const [year, setYear] = useState(initYear);
  const [month, setMonth] = useState(initMonth - 1); // 0-indexed
  const [assetFilter, setAssetFilter] = useState("all");
  const [copied, setCopied] = useState(false);
  const [rotError, setRotError] = useState<string | null>(null);
  const [rotating, startRotate] = useTransition();

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (assetFilter === "company_wide") return ev.assetId === null;
      if (assetFilter !== "all") return ev.assetId === assetFilter;
      return true;
    });
  }, [events, assetFilter]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEventItem[]>();
    for (const ev of filteredEvents) {
      const list = map.get(ev.date) ?? [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [filteredEvents]);

  const monthPrefix = `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}`;
  const monthEvents = useMemo(
    () =>
      filteredEvents
        .filter((ev) => ev.date.startsWith(monthPrefix))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [filteredEvents, monthPrefix]
  );

  const monthLabel = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month, 1)));

  const firstDayUtc = new Date(Date.UTC(year, month, 1));
  const startOffset = (firstDayUtc.getUTCDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  const cells: { dateStr: string | null; dayNum: number | null }[] = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push({ dateStr: null, dayNum: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      dateStr: `${monthPrefix}-${String(d).padStart(2, "0")}`,
      dayNum: d,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ dateStr: null, dayNum: null });
  }

  function stepMonth(delta: number) {
    const next = new Date(Date.UTC(year, month + delta, 1));
    setYear(next.getUTCFullYear());
    setMonth(next.getUTCMonth());
  }

  function jumpToday() {
    setYear(initYear);
    setMonth(initMonth - 1);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(icsUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  function handleRotate() {
    setRotError(null);
    startRotate(async () => {
      const res = await regenerateCalendarFeedToken();
      if (res.error) setRotError(res.error);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Deadlines Calendar</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Primary due dates and cancellation notice deadlines across your active obligations.
          </p>
        </div>
        <a
          href="/api/export/csv"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-secondary)]"
        >
          Export Register (CSV)
        </a>
      </div>

      {/* Controls */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={jumpToday}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
          >
            Next →
          </button>
          <h2 className="ml-2 text-base font-bold text-[var(--text-primary)]">{monthLabel}</h2>
        </div>

        <select
          value={assetFilter}
          onChange={(e) => setAssetFilter(e.target.value)}
          className="rounded-lg border px-2.5 py-1.5 text-xs"
        >
          <option value="all">All Assets</option>
          <option value="company_wide">Company-Wide</option>
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop Monthly Grid */}
      <div
        className="hidden overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] md:block"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="grid grid-cols-7 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-center text-xs font-semibold uppercase text-[var(--text-secondary)]">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-2.5">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((cell, idx) => {
            const dayEvents = cell.dateStr ? eventsByDate.get(cell.dateStr) ?? [] : [];
            const isToday = cell.dateStr === today;

            return (
              <div
                key={idx}
                className={`min-h-[104px] border-b border-r border-[var(--border-subtle)] p-2 last:border-r-0 ${
                  cell.dateStr ? "bg-[var(--bg-secondary)]" : "bg-[var(--bg-primary)] opacity-50"
                }`}
              >
                {cell.dayNum !== null && (
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        isToday
                          ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                  </div>
                )}

                <div className="space-y-1">
                  {dayEvents.map((ev) => {
                    const daysLeft = daysUntilDate(ev.date, today);
                    const pillStyle =
                      ev.kind === "notice"
                        ? {
                            backgroundColor: "var(--warn-bg)",
                            color: "var(--warn-text)",
                            borderColor: "var(--warn-border)",
                          }
                        : daysLeft < 0
                        ? {
                            backgroundColor: "var(--danger-bg)",
                            color: "var(--danger-text)",
                            borderColor: "var(--danger-border)",
                          }
                        : {
                            backgroundColor: "var(--bg-elevated)",
                            color: "var(--text-primary)",
                            borderColor: "var(--accent-primary)",
                          };

                    return (
                      <Link
                        key={ev.id}
                        href={`/obligations/${ev.obligationId}`}
                        title={`${ev.title} (${ev.assetName})`}
                        className="block truncate rounded border px-1.5 py-0.5 text-[11px] font-medium transition hover:opacity-85"
                        style={pillStyle}
                      >
                        {ev.kind === "notice" ? "Notice: " : ""}
                        {ev.title}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Month Agenda List (Mobile Primary & Desktop Summary) */}
      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          Deadlines in {monthLabel} ({monthEvents.length})
        </h3>
        {monthEvents.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            No active deadlines scheduled in {monthLabel}.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-sm">
            {monthEvents.map((ev) => (
              <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <Link
                    href={`/obligations/${ev.obligationId}`}
                    className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                  >
                    {ev.title}
                  </Link>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {ev.assetName} • {ev.kind === "notice" ? "Notice Deadline" : "Primary Due Date"}
                  </p>
                </div>
                <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                  {formatDateShort(ev.date)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Private .ics Calendar Subscription Card */}
      <section
        className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Sync to Google Calendar, Apple Calendar, or Outlook (.ics)
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Copy your private subscription link below. In Google Calendar, go to{" "}
            <strong>Other calendars (+) → From URL</strong> and paste it. Keep this URL private.
          </p>
        </div>

        {rotError && (
          <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-2.5 text-xs text-[var(--danger-text)]">
            {rotError}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            readOnly
            value={icsUrl}
            className="min-w-[240px] flex-1 rounded-lg border px-3 py-2 font-mono text-xs"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
          >
            {copied ? "Copied!" : "Copy Feed URL"}
          </button>
          {canManage && (
            <button
              type="button"
              disabled={rotating}
              onClick={handleRotate}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-60"
            >
              {rotating ? "Resetting..." : "Regenerate Link"}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
