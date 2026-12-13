"use client";

import { useState } from "react";

type ReminderDaysPickerProps = {
  name: string;
  label: string;
  helperText: string;
  initialDays: number[];
  presets: number[];
  minDay?: number;
  maxDay?: number;
  sortDirection?: "desc" | "asc";
  zeroLabel?: string;
  unitSuffix?: string;
};

export function ReminderDaysPicker({
  name,
  label,
  helperText,
  initialDays,
  presets,
  minDay = 0,
  maxDay = 730,
  sortDirection = "desc",
  zeroLabel = "Day of (0d)",
  unitSuffix = "d before",
}: ReminderDaysPickerProps) {
  const sortList = (list: number[]) =>
    Array.from(new Set(list)).sort((a, b) => (sortDirection === "desc" ? b - a : a - b));

  const [days, setDays] = useState<number[]>(() => sortList(initialDays));
  const [customInput, setCustomInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);

  function toggleDay(day: number) {
    setInputError(null);
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : sortList([...prev, day])
    );
  }

  function addCustomDays() {
    setInputError(null);
    const parts = customInput
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (parts.length === 0) return;

    const parsed: number[] = [];
    for (const part of parts) {
      const n = Number(part);
      if (!Number.isInteger(n) || n < minDay || n > maxDay) {
        setInputError(`Enter whole numbers between ${minDay} and ${maxDay} days.`);
        return;
      }
      parsed.push(n);
    }

    setDays((prev) => sortList([...prev, ...parsed]));
    setCustomInput("");
  }

  function formatDay(d: number): string {
    if (d === 0) return zeroLabel;
    return `${d}${unitSuffix}`;
  }

  return (
    <div className="space-y-2.5">
      <div>
        <p className="text-xs font-semibold text-[var(--text-primary)]">{label}</p>
        <p className="text-[11px] text-[var(--text-secondary)]">{helperText}</p>
      </div>

      {/* Marker so server action knows this picker rendered */}
      <input type="hidden" name={`${name}_present`} value="1" />
      {days.map((d) => (
        <input key={d} type="hidden" name={name} value={String(d)} />
      ))}

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const active = days.includes(preset);
          return (
            <button
              key={preset}
              type="button"
              onClick={() => toggleDay(preset)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {formatDay(preset)}
            </button>
          );
        })}
      </div>

      {/* Custom Days Input */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          name={`custom_${name}`}
          inputMode="numeric"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustomDays();
            }
          }}
          placeholder={`Add custom days (e.g. 45, 21, 5)`}
          className="w-56 rounded-lg border px-2.5 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={addCustomDays}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
        >
          Add Day
        </button>
      </div>

      {inputError && <p className="text-[11px] text-[var(--danger-text)]">{inputError}</p>}

      {/* Active Selected Schedule */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] font-medium text-[var(--text-secondary)]">Active:</span>
        {days.length === 0 ? (
          <span className="text-[11px] text-[var(--warn-text)]">
            None selected (will save with no scheduled offsets)
          </span>
        ) : (
          days.map((d) => (
            <span
              key={d}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
            >
              <span>{formatDay(d)}</span>
              <button
                type="button"
                aria-label={`Remove ${formatDay(d)}`}
                onClick={() => toggleDay(d)}
                className="ml-0.5 text-[var(--text-secondary)] hover:text-[var(--danger-text)]"
              >
                x
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
}
