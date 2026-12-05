"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";

export type ObligationActionState = {
  error: string | null;
};

function cleanDate(val: FormDataEntryValue | null): string | null {
  const s = String(val ?? "").trim();
  return s.length > 0 ? s : null;
}

function cleanText(val: FormDataEntryValue | null): string | null {
  const s = String(val ?? "").trim();
  return s.length > 0 ? s : null;
}

export async function saveObligation(
  _prevState: ObligationActionState,
  formData: FormData
): Promise<ObligationActionState> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can create or edit obligations." };
  }

  const obligationId = cleanText(formData.get("obligationId"));
  const title = String(formData.get("title") ?? "").trim();
  const assetId = cleanText(formData.get("asset_id"));
  const category = String(formData.get("category") ?? "General").trim() || "General";
  const status = String(formData.get("status") ?? "active").trim();
  const assignedTo = cleanText(formData.get("assigned_to")) ?? ctx.user.id;
  const primaryDueDate = cleanDate(formData.get("primary_due_date"));
  const primaryDueType = String(formData.get("primary_due_type") ?? "expiry").trim();
  const evidenceLocation = cleanText(formData.get("evidence_location"));

  const effectiveDate = cleanDate(formData.get("effective_date"));
  const noticeDeadline = cleanDate(formData.get("notice_deadline"));
  const inspectionDate = cleanDate(formData.get("inspection_date"));
  const paymentDate = cleanDate(formData.get("payment_date"));
  const paymentAmountRaw = cleanText(formData.get("payment_amount"));
  const paymentCurrency = String(formData.get("payment_currency") ?? "USD").trim();

  const counterpartyName = cleanText(formData.get("counterparty_name"));
  const authorityName = cleanText(formData.get("authority_name"));
  const referenceNumber = cleanText(formData.get("reference_number"));
  const description = cleanText(formData.get("description"));

  const recurrenceMode = String(formData.get("recurrence_mode") ?? "one_off").trim();
  const recurrenceIntervalRaw = cleanText(formData.get("recurrence_interval"));
  const recurrenceUnitRaw = cleanText(formData.get("recurrence_unit"));

  const notifyEmail = formData.get("notify_email") === "on";
  const notifyTelegram = formData.get("notify_telegram") === "on";
  const remindersPaused = formData.get("reminders_paused") === "on";

  const reminderDays = formData
    .getAll("reminder_days_before")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n >= 0)
    .sort((a, b) => b - a);

  if (title.length < 2) {
    return { error: "Obligation title must be at least 2 characters." };
  }

  if ((status === "active" || status === "completed") && !primaryDueDate) {
    return {
      error: "Active obligations require a Primary Due Date. Switch Status to Draft if you do not have the date yet.",
    };
  }

  let paymentAmount: number | null = null;
  if (paymentAmountRaw !== null) {
    const parsed = Number(paymentAmountRaw);
    if (Number.isNaN(parsed) || parsed < 0) {
      return { error: "Payment amount must be a valid positive number." };
    }
    paymentAmount = parsed;
  }

  let recurrenceInterval: number | null = null;
  let recurrenceUnit: string | null = null;
  if (recurrenceMode !== "one_off") {
    const intervalNum = recurrenceIntervalRaw ? Number(recurrenceIntervalRaw) : 1;
    if (!Number.isInteger(intervalNum) || intervalNum < 1) {
      return { error: "Recurrence interval must be a whole number (1 or greater)." };
    }
    recurrenceInterval = intervalNum;
    recurrenceUnit = recurrenceUnitRaw ?? "years";
  }

  const supabase = await createClient();

  const payload = {
    asset_id: assetId,
    title,
    category,
    status,
    assigned_to: assignedTo,
    primary_due_date: primaryDueDate,
    primary_due_type: primaryDueType,
    evidence_location: evidenceLocation,
    effective_date: effectiveDate,
    notice_deadline: noticeDeadline,
    inspection_date: inspectionDate,
    payment_date: paymentDate,
    payment_amount: paymentAmount,
    payment_currency: paymentCurrency,
    counterparty_name: counterpartyName,
    authority_name: authorityName,
    reference_number: referenceNumber,
    description,
    recurrence_mode: recurrenceMode,
    recurrence_interval: recurrenceInterval,
    recurrence_unit: recurrenceUnit,
    reminder_days_before: reminderDays.length > 0 ? reminderDays : [30, 14, 7, 0],
    notify_email: notifyEmail,
    notify_telegram: notifyTelegram,
    reminders_paused: remindersPaused,
  };

  if (!obligationId) {
    if (status === "active") {
      const { count } = await supabase
        .from("obligations")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", ctx.workspace.id)
        .eq("status", "active");

      if ((count ?? 0) >= ctx.workspace.max_active_obligations) {
        return {
          error: `Plan limit reached (${ctx.workspace.max_active_obligations} active obligations).`,
        };
      }
    }

    const { data: created, error } = await supabase
      .from("obligations")
      .insert({
        ...payload,
        workspace_id: ctx.workspace.id,
        created_by: ctx.user.id,
      })
      .select("id")
      .single();

    if (error) return { error: error.message };

    await supabase.from("activity_logs").insert({
      workspace_id: ctx.workspace.id,
      actor_user_id: ctx.user.id,
      entity_type: "obligation",
      entity_id: created.id,
      action: "created",
      summary: `Created obligation "${title}"`,
    });
  } else {
    const { error } = await supabase
      .from("obligations")
      .update(payload)
      .eq("id", obligationId)
      .eq("workspace_id", ctx.workspace.id);

    if (error) return { error: error.message };

    await supabase.from("activity_logs").insert({
      workspace_id: ctx.workspace.id,
      actor_user_id: ctx.user.id,
      entity_type: "obligation",
      entity_id: obligationId,
      action: "updated",
      summary: `Updated obligation "${title}"`,
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/obligations");
  revalidatePath("/assets");
  redirect("/obligations");
}

export async function archiveObligation(obligationId: string) {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return;
  if (ctx.role !== "owner" && ctx.role !== "admin") return;

  const supabase = await createClient();
  const { data: ob } = await supabase
    .from("obligations")
    .update({ status: "archived", reminders_paused: true })
    .eq("id", obligationId)
    .eq("workspace_id", ctx.workspace.id)
    .select("title")
    .single();

  if (ob) {
    await supabase.from("activity_logs").insert({
      workspace_id: ctx.workspace.id,
      actor_user_id: ctx.user.id,
      entity_type: "obligation",
      entity_id: obligationId,
      action: "archived",
      summary: `Archived obligation "${ob.title}"`,
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/obligations");
  redirect("/obligations");
}