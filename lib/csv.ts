import { CURRENCY_OPTIONS, DUE_TYPE_LABELS, OBLIGATION_CATEGORIES } from "@/lib/obligations";

export type CsvImportField =
  | "title"
  | "primary_due_date"
  | "asset_name"
  | "category"
  | "primary_due_type"
  | "notice_deadline"
  | "effective_date"
  | "counterparty_name"
  | "authority_name"
  | "reference_number"
  | "evidence_location"
  | "reminder_days_before"
  | "payment_amount"
  | "payment_currency"
  | "description";

export type MappedImportRow = {
  rowNumber: number;
  title: string;
  primary_due_date: string | null;
  asset_name: string | null;
  category: string;
  primary_due_type: string;
  notice_deadline: string | null;
  effective_date: string | null;
  counterparty_name: string | null;
  authority_name: string | null;
  reference_number: string | null;
  evidence_location: string | null;
  reminder_days_before: number[];
  payment_amount: number | null;
  payment_currency: string;
  description: string | null;
};

export const CSV_FIELD_DEFS: {
  key: CsvImportField;
  label: string;
  required?: boolean;
  aliases: string[];
}[] = [
  {
    key: "title",
    label: "Obligation Title",
    required: true,
    aliases: ["title", "obligation", "obligation title", "name", "item", "licence", "license", "permit", "document"],
  },
  {
    key: "primary_due_date",
    label: "Primary Due Date (YYYY-MM-DD)",
    aliases: ["primary_due_date", "due_date", "due date", "expiry", "expiry_date", "expiry date", "renewal date", "deadline", "date"],
  },
  {
    key: "asset_name",
    label: "Asset / Location Name",
    aliases: ["asset_name", "asset", "asset / location", "vessel", "property", "location", "entity"],
  },
  {
    key: "category",
    label: "Category",
    aliases: ["category", "type", "group"],
  },
  {
    key: "primary_due_type",
    label: "Date Type",
    aliases: ["primary_due_type", "due_type", "date_type", "date type"],
  },
  {
    key: "notice_deadline",
    label: "Notice Deadline (YYYY-MM-DD)",
    aliases: ["notice_deadline", "notice deadline", "cancellation deadline", "notice_date"],
  },
  {
    key: "effective_date",
    label: "Effective Date (YYYY-MM-DD)",
    aliases: ["effective_date", "effective date", "issue_date", "issue date", "start date"],
  },
  {
    key: "counterparty_name",
    label: "Supplier / Counterparty",
    aliases: ["counterparty_name", "counterparty", "supplier", "vendor", "insurer", "broker"],
  },
  {
    key: "authority_name",
    label: "Issuing Authority",
    aliases: ["authority_name", "authority", "issuing authority", "regulator", "ministry"],
  },
  {
    key: "reference_number",
    label: "Reference / Policy #",
    aliases: ["reference_number", "reference", "ref", "policy", "policy number", "licence number", "license number"],
  },
  {
    key: "evidence_location",
    label: "Evidence Link / Location",
    aliases: ["evidence_location", "evidence", "document link", "link", "url", "file location", "folder"],
  },
  {
    key: "reminder_days_before",
    label: "Reminder Days (e.g. 90;60;30;7;0)",
    aliases: ["reminder_days_before", "reminder days", "reminders", "lead days"],
  },
  {
    key: "payment_amount",
    label: "Estimated Amount",
    aliases: ["payment_amount", "amount", "fee", "cost", "premium"],
  },
  {
    key: "payment_currency",
    label: "Currency (USD, MVR...)",
    aliases: ["payment_currency", "currency"],
  },
  {
    key: "description",
    label: "Notes",
    aliases: ["description", "notes", "remarks", "comments"],
  },
];

export const SAMPLE_IMPORT_CSV = [
  "title,primary_due_date,asset_name,category,primary_due_type,notice_deadline,counterparty_name,authority_name,reference_number,evidence_location,reminder_days_before,payment_amount,payment_currency,description",
  '"Vessel Safety & Seaworthiness Certificate",2027-03-15,"",Vessel Safety & Certs,expiry,,"",Ministry of Transport,VSC-2026-0412,https://drive.google.com/example,"90;60;30;14;7;0",450,USD,"Annual marine safety survey"',
  '"Commercial Hull & Liability Policy",2027-06-30,"",Insurance,renewal,2027-05-15,Allied Insurance,"",POL-88912,"Male Office - Insurance Binder","60;30;14;0",2400,USD,"Confirm broker quote 45 days ahead"',
].join("\r\n");

export function parseCsvMatrix(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

export function autoMapCsvHeaders(headers: string[]): Partial<Record<CsvImportField, number>> {
  const normalized = headers.map((h) => h.trim().toLowerCase().replace(/[_-]+/g, " "));
  const mapping: Partial<Record<CsvImportField, number>> = {};
  const usedCols = new Set<number>();

  for (const field of CSV_FIELD_DEFS) {
    let matchIndex = -1;
    for (let i = 0; i < normalized.length; i++) {
      if (usedCols.has(i)) continue;
      const h = normalized[i];
      if (field.aliases.some((alias) => alias.replace(/[_-]+/g, " ") === h)) {
        matchIndex = i;
        break;
      }
    }
    if (matchIndex >= 0) {
      mapping[field.key] = matchIndex;
      usedCols.add(matchIndex);
    }
  }

  return mapping;
}

export function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const [y, m, d] = val.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function parseCsvReminderDays(raw: string): { days: number[]; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { days: [90, 60, 30, 14, 7, 0], error: null };

  const parts = trimmed
    .split(/[;|,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const set = new Set<number>();
  for (const part of parts) {
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 730) {
      return {
        days: [],
        error: `Invalid reminder day "${part}" (use whole numbers 0 to 730).`,
      };
    }
    set.add(n);
  }

  return {
    days: Array.from(set).sort((a, b) => b - a),
    error: null,
  };
}

export function normalizeCategory(raw: string): string {
  const trimmed = raw.trim().slice(0, 80);
  if (!trimmed) return "General";
  const matched = OBLIGATION_CATEGORIES.find(
    (c) => c.toLowerCase() === trimmed.toLowerCase()
  );
  return matched ?? trimmed;
}

export function normalizeDueType(raw: string): string {
  const key = raw.trim().toLowerCase().replace(/\s+/g, "_");
  if (key in DUE_TYPE_LABELS) return key;
  return "expiry";
}

export function normalizeCurrency(raw: string): string {
  const code = raw.trim().toUpperCase();
  if (CURRENCY_OPTIONS.includes(code)) return code;
  return "USD";
}