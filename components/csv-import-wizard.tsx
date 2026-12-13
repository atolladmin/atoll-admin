"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  autoMapCsvHeaders,
  CSV_FIELD_DEFS,
  isValidIsoDate,
  normalizeCategory,
  normalizeCurrency,
  normalizeDueType,
  parseCsvMatrix,
  parseCsvReminderDays,
  SAMPLE_IMPORT_CSV,
  type CsvImportField,
  type MappedImportRow,
} from "@/lib/csv";
import { importObligationsBatch, type CsvImportResult } from "@/app/(app)/obligations/import/actions";

type PreviewEntry = {
  rowNumber: number;
  mapped: MappedImportRow;
  errors: string[];
  warnings: string[];
};

const MAX_FILE_BYTES = 1024 * 1024; // 1 MB
const MAX_ROWS = 200;

export function CsvImportWizard({
  assetNames,
  remainingSlots,
}: {
  assetNames: string[];
  remainingSlots: number;
}) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [dataRows, setDataRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Partial<Record<CsvImportField, number>>>({});
  const [parseError, setParseError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<CsvImportResult | null>(null);
  const [pending, startTransition] = useTransition();

  const assetNameSet = useMemo(
    () => new Set(assetNames.map((n) => n.trim().toLowerCase())),
    [assetNames]
  );

  function downloadTemplate() {
    const blob = new Blob([SAMPLE_IMPORT_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "atoll-admin-import-template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setParseError(null);
    setImportResult(null);

    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setParseError("File exceeds 1 MB limit. Please split large spreadsheets into smaller batches.");
      return;
    }

    try {
      const text = await file.text();
      const matrix = parseCsvMatrix(text);
      if (matrix.length < 2) {
        setParseError("CSV must contain a header row and at least one data row.");
        return;
      }

      const headerRow = matrix[0];
      const bodyRows = matrix.slice(1);
      if (bodyRows.length > MAX_ROWS) {
        setParseError(
          `CSV contains ${bodyRows.length} rows. Maximum is ${MAX_ROWS} rows per import batch.`
        );
        return;
      }

      setFileName(file.name);
      setHeaders(headerRow);
      setDataRows(bodyRows);
      setMapping(autoMapCsvHeaders(headerRow));
    } catch {
      setParseError("Could not read this file as UTF-8 CSV.");
    }
  }

  const preview: PreviewEntry[] = useMemo(() => {
    if (dataRows.length === 0) return [];

    const readCell = (row: string[], field: CsvImportField): string => {
      const idx = mapping[field];
      if (idx === undefined || idx < 0) return "";
      return (row[idx] ?? "").trim();
    };

    return dataRows.map((row, i) => {
      const rowNumber = i + 2;
      const errors: string[] = [];
      const warnings: string[] = [];

      const title = readCell(row, "title");
      if (title.length < 2) {
        errors.push("Missing or too short Obligation Title.");
      }

      const primaryDueRaw = readCell(row, "primary_due_date");
      let primaryDue: string | null = null;
      if (primaryDueRaw) {
        if (isValidIsoDate(primaryDueRaw)) {
          primaryDue = primaryDueRaw;
        } else {
          errors.push(`Due date "${primaryDueRaw}" must be YYYY-MM-DD (e.g. 2027-03-15).`);
        }
      } else {
        warnings.push("No due date - will import as Draft.");
      }

      const noticeRaw = readCell(row, "notice_deadline");
      let noticeDeadline: string | null = null;
      if (noticeRaw) {
        if (isValidIsoDate(noticeRaw)) noticeDeadline = noticeRaw;
        else errors.push(`Notice deadline "${noticeRaw}" must be YYYY-MM-DD.`);
      }

      const effectiveRaw = readCell(row, "effective_date");
      let effectiveDate: string | null = null;
      if (effectiveRaw) {
        if (isValidIsoDate(effectiveRaw)) effectiveDate = effectiveRaw;
        else errors.push(`Effective date "${effectiveRaw}" must be YYYY-MM-DD.`);
      }

      const amountRaw = readCell(row, "payment_amount").replace(/,/g, "");
      let paymentAmount: number | null = null;
      if (amountRaw) {
        const parsed = Number(amountRaw);
        if (!Number.isFinite(parsed) || parsed < 0) {
          errors.push(`Amount "${amountRaw}" is not a valid positive number.`);
        } else {
          paymentAmount = parsed;
        }
      }

      const reminderParsed = parseCsvReminderDays(readCell(row, "reminder_days_before"));
      if (reminderParsed.error) {
        errors.push(reminderParsed.error);
      }

      const assetName = readCell(row, "asset_name") || null;
      if (assetName && !assetNameSet.has(assetName.toLowerCase())) {
        warnings.push(`Asset "${assetName}" not found - will import as Company-Wide.`);
      }

      return {
        rowNumber,
        errors,
        warnings,
        mapped: {
          rowNumber,
          title,
          primary_due_date: primaryDue,
          asset_name: assetName,
          category: normalizeCategory(readCell(row, "category")),
          primary_due_type: normalizeDueType(readCell(row, "primary_due_type")),
          notice_deadline: noticeDeadline,
          effective_date: effectiveDate,
          counterparty_name: readCell(row, "counterparty_name") || null,
          authority_name: readCell(row, "authority_name") || null,
          reference_number: readCell(row, "reference_number") || null,
          evidence_location: readCell(row, "evidence_location") || null,
          reminder_days_before: reminderParsed.days,
          payment_amount: paymentAmount,
          payment_currency: normalizeCurrency(readCell(row, "payment_currency")),
          description: readCell(row, "description") || null,
        },
      };
    });
  }, [dataRows, mapping, assetNameSet]);

  const validEntries = useMemo(() => preview.filter((p) => p.errors.length === 0), [preview]);
  const errorEntries = useMemo(() => preview.filter((p) => p.errors.length > 0), [preview]);

  function handleImport() {
    if (validEntries.length === 0) return;
    setImportResult(null);
    startTransition(async () => {
      const res = await importObligationsBatch(validEntries.map((v) => v.mapped));
      setImportResult(res);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/obligations"
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
          >
            &larr; Back to Obligations Register
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Import Obligations from CSV
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Upload a spreadsheet, verify column mapping, and preview every row before importing.
            Remaining active plan slots: <strong>{Math.max(0, remainingSlots)}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={downloadTemplate}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
        >
          Download Starter CSV Template
        </button>
      </div>

      {/* Metadata-First Privacy Notice */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
        <p className="font-semibold text-[var(--text-primary)]">
          Format &amp; Data Minimisation Guidance
        </p>
        <p className="mt-1">
          Use ISO dates (<strong>YYYY-MM-DD</strong>, e.g. 2027-03-15) to avoid day/month confusion.
          Keep imports metadata-focused (titles, dates, reference numbers, and folder links) and
          avoid importing sensitive personal ID numbers or passport copies.
        </p>
      </div>

      {/* Step 1: Upload CSV */}
      <section
        className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <h2 className="text-sm font-bold text-[var(--text-primary)]">1. Select CSV File</h2>
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileSelect}
          className="block w-full text-xs text-[var(--text-secondary)] file:mr-3 file:rounded-lg file:border file:border-[var(--border-subtle)] file:bg-[var(--bg-elevated)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--text-primary)] hover:file:border-[var(--accent-primary)]"
        />
        {fileName && (
          <p className="text-xs text-[var(--text-secondary)]">
            Loaded <strong>{fileName}</strong> ({dataRows.length} rows, {headers.length} columns).
          </p>
        )}
        {parseError && (
          <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
            {parseError}
          </div>
        )}
      </section>

      {/* Step 2: Column Mapping */}
      {headers.length > 0 && (
        <section
          className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              2. Map Spreadsheet Columns
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Matching headers were auto-detected. Adjust any column below before importing.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CSV_FIELD_DEFS.map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  {field.label} {field.required ? "*" : ""}
                </label>
                <select
                  value={mapping[field.key] ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMapping((prev) => ({
                      ...prev,
                      [field.key]: val === "" ? undefined : Number(val),
                    }));
                  }}
                  className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs"
                >
                  <option value="">Ignore / Not in CSV</option>
                  {headers.map((h, idx) => (
                    <option key={`${h}-${idx}`} value={idx}>
                      {h || `Column ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Import Result Banner */}
      {importResult?.error && (
        <div className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-xs text-[var(--danger-text)]">
          {importResult.error}
        </div>
      )}

      {importResult && !importResult.error && (
        <div className="space-y-3 rounded-xl border border-[var(--ok-border)] bg-[var(--ok-bg)] p-5 text-xs text-[var(--ok-text)]">
          <p className="text-sm font-bold">
            Imported {importResult.importedCount} obligations successfully.
          </p>
          <p>
            Draft rows without due dates: {importResult.draftCount ?? 0}. Unmatched asset rows set
            to Company-Wide: {importResult.unmatchedAssetsCount ?? 0}.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/obligations"
              className="rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
            >
              View Obligations Register
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      )}

      {/* Step 3: Validation Preview & Confirm */}
      {preview.length > 0 && (
        <section
          className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                3. Preview &amp; Validate ({preview.length} rows)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Ready to import: <strong>{validEntries.length}</strong> • Rows with errors
                (skipped): <strong>{errorEntries.length}</strong>
              </p>
            </div>

            <button
              type="button"
              disabled={pending || validEntries.length === 0}
              onClick={handleImport}
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending
                ? "Importing..."
                : `Import ${validEntries.length} Valid Obligation${validEntries.length === 1 ? "" : "s"}`}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  <th className="px-4 py-2.5 font-semibold">Row</th>
                  <th className="px-4 py-2.5 font-semibold">Title</th>
                  <th className="px-4 py-2.5 font-semibold">Due Date</th>
                  <th className="px-4 py-2.5 font-semibold">Category</th>
                  <th className="px-4 py-2.5 font-semibold">Validation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {preview.slice(0, 50).map((entry) => (
                  <tr key={entry.rowNumber}>
                    <td className="px-4 py-2.5 font-mono text-[var(--text-secondary)]">
                      #{entry.rowNumber}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                      {entry.mapped.title || "(empty)"}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[var(--text-secondary)]">
                      {entry.mapped.primary_due_date ?? "Draft"}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--text-secondary)]">
                      {entry.mapped.category}
                    </td>
                    <td className="px-4 py-2.5">
                      {entry.errors.length > 0 ? (
                        <div className="space-y-0.5 text-[var(--danger-text)]">
                          {entry.errors.map((err, idx) => (
                            <p key={idx}>Error: {err}</p>
                          ))}
                        </div>
                      ) : entry.warnings.length > 0 ? (
                        <div className="space-y-0.5 text-[var(--warn-text)]">
                          {entry.warnings.map((warn, idx) => (
                            <p key={idx}>Note: {warn}</p>
                          ))}
                        </div>
                      ) : (
                        <span className="font-semibold text-[var(--ok-text)]">Ready</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {preview.length > 50 && (
            <p className="border-t border-[var(--border-subtle)] px-5 py-2.5 text-xs text-[var(--text-secondary)]">
              Showing first 50 rows of {preview.length}. All {validEntries.length} valid rows will
              be included when you click Import.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
