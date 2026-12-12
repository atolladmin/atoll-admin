"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import {
  isValidIsoDate,
  normalizeCategory,
  normalizeCurrency,
  normalizeDueType,
  type MappedImportRow,
} from "@/lib/csv";

export type CsvImportResult = {
  error: string | null;
  importedCount?: number;
  draftCount?: number;
  unmatchedAssetsCount?: number;
};

const MAX_BATCH_ROWS = 200;

export async function importObligationsBatch(
  rows: MappedImportRow[]
): Promise<CsvImportResult> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can bulk import obligations." };
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    return { error: "No valid rows were provided for import." };
  }

  if (rows.length > MAX_BATCH_ROWS) {
    return {
      error: `Please import at most ${MAX_BATCH_ROWS} rows per batch (received ${rows.length}).`,
    };
  }

  const supabase = await createClient();

  // Fetch workspace assets and active count in parallel
  const [assetsRes, countRes] = await Promise.all([
    supabase
      .from("assets")
      .select("id, name, status")
      .eq("workspace_id", ctx.workspace.id)
      .neq("status", "archived"),
    supabase
      .from("obligations")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id)
      .eq("status", "active"),
  ]);

  const assetByName = new Map<string, string>();
  for (const a of (assetsRes.data ?? []) as { id: string; name: string }[]) {
    assetByName.set(a.name.trim().toLowerCase(), a.id);
  }

  const payloads: Record<string, unknown>[] = [];
  let activeInBatch = 0;
  let draftInBatch = 0;
  let unmatchedAssetsCount = 0;

  for (const row of rows) {
    const title = String(row.title ?? "").trim().slice(0, 180);
    if (title.length < 2) {
      return { error: `Row ${row.rowNumber}: Title must be at least 2 characters.` };
    }

    const primaryDue = row.primary_due_date ? String(row.primary_due_date).trim() : null;
    if (primaryDue && !isValidIsoDate(primaryDue)) {
      return {
        error: `Row ${row.rowNumber}: Primary Due Date "${primaryDue}" must use YYYY-MM-DD format.`,
      };
    }

    const noticeDeadline = row.notice_deadline ? String(row.notice_deadline).trim() : null;
    if (noticeDeadline && !isValidIsoDate(noticeDeadline)) {
      return {
        error: `Row ${row.rowNumber}: Notice Deadline "${noticeDeadline}" must use YYYY-MM-DD format.`,
      };
    }

    const effectiveDate = row.effective_date ? String(row.effective_date).trim() : null;
    if (effectiveDate && !isValidIsoDate(effectiveDate)) {
      return {
        error: `Row ${row.rowNumber}: Effective Date "${effectiveDate}" must use YYYY-MM-DD format.`,
      };
    }

    let paymentAmount: number | null = null;
    if (row.payment_amount !== null && row.payment_amount !== undefined) {
      const n = Number(row.payment_amount);
      if (!Number.isFinite(n) || n < 0) {
        return { error: `Row ${row.rowNumber}: Estimated Amount must be a valid positive number.` };
      }
      paymentAmount = n;
    }

    const reminderDays = Array.isArray(row.reminder_days_before)
      ? Array.from(
          new Set(
            row.reminder_days_before.filter(
              (n) => Number.isInteger(n) && n >= 0 && n <= 730
            )
          )
        ).sort((a, b) => b - a)
      : [90, 60, 30, 14, 7, 0];

    let assetId: string | null = null;
    const rawAsset = row.asset_name ? String(row.asset_name).trim() : "";
    if (rawAsset) {
      const found = assetByName.get(rawAsset.toLowerCase());
      if (found) {
        assetId = found;
      } else {
        unmatchedAssetsCount++;
      }
    }

    const status = primaryDue ? "active" : "draft";
    if (status === "active") activeInBatch++;
    else draftInBatch++;

    payloads.push({
      workspace_id: ctx.workspace.id,
      created_by: ctx.user.id,
      assigned_to: ctx.user.id,
      asset_id: assetId,
      title,
      category: normalizeCategory(String(row.category ?? "General")),
      status,
      primary_due_date: primaryDue,
      primary_due_type: normalizeDueType(String(row.primary_due_type ?? "expiry")),
      notice_deadline: noticeDeadline,
      effective_date: effectiveDate,
      counterparty_name: row.counterparty_name ? String(row.counterparty_name).trim().slice(0, 160) : null,
      authority_name: row.authority_name ? String(row.authority_name).trim().slice(0, 160) : null,
      reference_number: row.reference_number ? String(row.reference_number).trim().slice(0, 120) : null,
      evidence_location: row.evidence_location ? String(row.evidence_location).trim().slice(0, 500) : null,
      payment_amount: paymentAmount,
      payment_currency: normalizeCurrency(String(row.payment_currency ?? "USD")),
      description: row.description ? String(row.description).trim().slice(0, 1000) : null,
      recurrence_mode: "on_completion",
      recurrence_interval: 1,
      recurrence_unit: "years",
      reminder_days_before: reminderDays.length > 0 ? reminderDays : [90, 60, 30, 14, 7, 0],
      overdue_reminder_days: [3, 7],
      notify_email: true,
      notify_telegram: true,
      reminders_paused: false,
    });
  }

  const currentActive = countRes.count ?? 0;
  if (currentActive + activeInBatch > ctx.workspace.max_active_obligations) {
    return {
      error: `Import would exceed your workspace limit (${currentActive} active + ${activeInBatch} new exceeds max ${ctx.workspace.max_active_obligations}).`,
    };
  }

  const { error: insertError } = await supabase.from("obligations").insert(payloads);
  if (insertError) {
    return { error: `Import failed: ${insertError.message}` };
  }

  await supabase.from("activity_logs").insert({
    workspace_id: ctx.workspace.id,
    actor_user_id: ctx.user.id,
    entity_type: "obligation",
    entity_id: ctx.workspace.id,
    action: "bulk_imported",
    summary: `Bulk imported ${payloads.length} obligations from CSV (${activeInBatch} active, ${draftInBatch} draft)`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/obligations");
  revalidatePath("/assets");
  revalidatePath("/calendar");

  return {
    error: null,
    importedCount: payloads.length,
    draftCount: draftInBatch,
    unmatchedAssetsCount,
  };
}