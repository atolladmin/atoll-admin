export function getTodayInTimezone(timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone || "Indian/Maldives",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  }
}

export function daysUntilDate(dueDate: string, today: string): number {
  const [dy, dm, dd] = dueDate.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  const dueUtc = Date.UTC(dy, dm - 1, dd);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((dueUtc - todayUtc) / 86400000);
}

export function formatDateShort(dateStr: string | null): string {
  if (!dateStr) return "No date set";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function addRecurrenceInterval(
  baseDateStr: string,
  interval: number | null,
  unit: string | null
): string {
  if (!baseDateStr || !interval || !unit) return "";
  const [y, m, d] = baseDateStr.split("-").map(Number);
  if (!y || !m || !d) return "";

  const dt = new Date(Date.UTC(y, m - 1, d));

  if (unit === "days") {
    dt.setUTCDate(dt.getUTCDate() + interval);
  } else if (unit === "weeks") {
    dt.setUTCDate(dt.getUTCDate() + interval * 7);
  } else if (unit === "months") {
    const targetMonth = dt.getUTCMonth() + interval;
    const targetYear = dt.getUTCFullYear() + Math.floor(targetMonth / 12);
    const normMonth = ((targetMonth % 12) + 12) % 12;
    const maxDay = new Date(Date.UTC(targetYear, normMonth + 1, 0)).getUTCDate();
    dt.setUTCFullYear(targetYear, normMonth, Math.min(d, maxDay));
  } else if (unit === "years") {
    const targetYear = dt.getUTCFullYear() + interval;
    const maxDay = new Date(Date.UTC(targetYear, m, 0)).getUTCDate();
    dt.setUTCFullYear(targetYear, m - 1, Math.min(d, maxDay));
  } else {
    return "";
  }

  const yyyy = String(dt.getUTCFullYear()).padStart(4, "0");
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function isSafeHttpUrl(value: string | null): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}