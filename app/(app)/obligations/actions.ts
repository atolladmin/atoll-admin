"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { formatDateShort } from "@/lib/dates";

export type ObligationActionState = {
  error: string | null;
};

export type RenewalActionState = {
  error: string | null;
  message?: string | null;
  completedTick?: number;
};

function cleanDate(val: FormDataEntryValue | null): string | null {
  const s = String(val ?? "").trim();
  return s.length > 0 ? s : null;
}

function cleanText(val: FormDataEntryValue | null): string | null {
  const s = String(val ?? "").trim();
  return s.length > 0 ? s : null;
}

function parseDayOffsets(
  values: FormDataEntryValue[],
  customRaw: FormDataEntryValue | null,
  minDay: number,
  maxDay: number,
  sortDir: "desc" | "asc"
): { days: number[]; error: string | null } {
  const set = new Set<number>();

  for (const v of values) {
    const n = Number(String(v).trim());
    if (Number.isInteger(n) && n >= minDay && n <= maxDay) {
      set.add(n);
    }
  }

  const extra = String(customRaw ?? "").trim();
  if (extra) {
    const parts = extra
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of parts) {
      const n = Number(part);
      if (!Number.isInteger(n) || n < minDay || n > maxDay) {
        return {
          days: [],
          error: `Custom reminder days must be whole numbers between ${minDay} and ${maxDay}.`,
        };
      }
      set.add(n);
    }
  }

  const sorted = Array.from(set).sort((a, b) => (sortDir === "desc" ? b - a : a - b));
  return { days: sorted, error: null };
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
  const hasEscalationField = formData.has("escalation_user_id");
  const escalationUserId = cleanText(formData.get("escalation_user_id"));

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

  const reminderParsed = parseDayOffsets(
    formData.getAll("reminder_days_before"),
    formData.get("custom_reminder_days_before"),
    0,
    730,
    "desc"
  );
  if (reminderParsed.error) return { error: reminderParsed.error };

  const hasOverduePicker = formData.has("overdue_reminder_days_present");
  const overdueParsed = parseDayOffsets(
    formData.getAll("overdue_reminder_days"),
    formData.get("custom_overdue_reminder_days"),
    1,
    365,
    "asc"
  );
  if (overdueParsed.error) return { error: overdueParsed.error };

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

  const hasReminderPicker = formData.has("reminder_days_before_present");
  const finalReminderDays = hasReminderPicker
    ? reminderParsed.days
    : reminderParsed.days.length > 0
    ? reminderParsed.days
    : [30, 14, 7, 0];

  const payload: Record<string, unknown> = {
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
    reminder_days_before: finalReminderDays,
    notify_email: notifyEmail,
    notify_telegram: notifyTelegram,
    reminders_paused: remindersPaused,
  };

  if (hasEscalationField) {
    payload.escalation_user_id = escalationUserId;
  }
  if (hasOverduePicker) {
    payload.overdue_reminder_days = overdueParsed.days;
  }

  let targetId = obligationId;

  if (!targetId) {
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
    targetId = created.id;

    await supabase.from("activity_logs").insert({
      workspace_id: ctx.workspace.id,
      actor_user_id: ctx.user.id,
      entity_type: "obligation",
      entity_id: targetId,
      action: "created",
      summary: `Created obligation "${title}"`,
    });
  } else {
    const { error } = await supabase
      .from("obligations")
      .update(payload)
      .eq("id", targetId)
      .eq("workspace_id", ctx.workspace.id);

    if (error) return { error: error.message };

    await supabase.from("activity_logs").insert({
      workspace_id: ctx.workspace.id,
      actor_user_id: ctx.user.id,
      entity_type: "obligation",
      entity_id: targetId,
      action: "updated",
      summary: `Updated obligation "${title}"`,
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/obligations");
  revalidatePath(`/obligations/${targetId}`);
  revalidatePath("/assets");
  redirect(`/obligations/${targetId}`);
}

export async function completeOrRenewObligation(
  prevState: RenewalActionState,
  formData: FormData
): Promise<RenewalActionState> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return { error: "Workspace not found." };
  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return { error: "Only Owners and Administrators can record renewals or completions." };
  }

  const obligationId = cleanText(formData.get("obligationId"));
  const outcome = String(formData.get("outcome") ?? "renewed").trim();
  const completedDate = cleanDate(formData.get("completed_date"));
  const nextDueDate = cleanDate(formData.get("next_due_date"));
  const nextEffectiveDate = cleanDate(formData.get("next_effective_date"));
  const nextNoticeDeadline = cleanDate(formData.get("next_notice_deadline"));
  const newEvidenceLocation = cleanText(formData.get("new_evidence_location"));
  const notes = cleanText(formData.get("notes"));

  if (!obligationId) return { error: "Missing obligation ID." };
  if (!["renewed", "completed", "cancelled"].includes(outcome)) {
    return { error: "Invalid outcome selected." };
  }
  if (outcome === "renewed" && !nextDueDate) {
    return { error: "Please enter the Next Due / Expiry Date to start the renewed cycle." };
  }

  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase
    .from("obligations")
    .select(
      "id, title, asset_id, effective_date, primary_due_date, evidence_location, current_cycle_number"
    )
    .eq("id", obligationId)
    .eq("workspace_id", ctx.workspace.id)
    .single();

  if (fetchError || !existing) {
    return { error: "Obligation not found." };
  }

  const completedIso = completedDate
    ? new Date(`${completedDate}T12:00:00Z`).toISOString()
    : new Date().toISOString();

  const { error: cycleError } = await supabase.from("obligation_cycles").insert({
    workspace_id: ctx.workspace.id,
    obligation_id: existing.id,
    cycle_number: existing.current_cycle_number,
    effective_date: existing.effective_date,
    due_date: existing.primary_due_date,
    completed_at: completedIso,
    completed_by: ctx.user.id,
    outcome,
    evidence_location: existing.evidence_location,
    notes,
  });

  if (cycleError) {
    return { error: `Could not save renewal history: ${cycleError.message}` };
  }

  let summary = "";
  let successMsg = "";

  if (outcome === "renewed") {
    const nextCycle = existing.current_cycle_number + 1;
    const { error: updateError } = await supabase
      .from("obligations")
      .update({
        status: "active",
        current_cycle_number: nextCycle,
        effective_date: nextEffectiveDate ?? completedDate ?? existing.effective_date,
        primary_due_date: nextDueDate,
        notice_deadline: nextNoticeDeadline,
        evidence_location: newEvidenceLocation ?? existing.evidence_location,
        reminders_paused: false,
      })
      .eq("id", existing.id)
      .eq("workspace_id", ctx.workspace.id);

    if (updateError) return { error: updateError.message };

    summary = `Renewed "${existing.title}" (Cycle ${existing.current_cycle_number} -> Cycle ${nextCycle}, next due ${formatDateShort(nextDueDate)})`;
    successMsg = `Cycle ${existing.current_cycle_number} archived to history. Active schedule advanced to Cycle ${nextCycle} (${formatDateShort(nextDueDate)}).`;
  } else if (outcome === "completed") {
    const fallbackDue =
      existing.primary_due_date ?? completedDate ?? new Date().toISOString().slice(0, 10);
    const { error: updateError } = await supabase
      .from("obligations")
      .update({
        status: "completed",
        primary_due_date: fallbackDue,
        evidence_location: newEvidenceLocation ?? existing.evidence_location,
        reminders_paused: true,
      })
      .eq("id", existing.id)
      .eq("workspace_id", ctx.workspace.id);

    if (updateError) return { error: updateError.message };

    summary = `Marked "${existing.title}" as completed (Cycle ${existing.current_cycle_number})`;
    successMsg = "Marked as completed. Past record saved to history and future reminders stopped.";
  } else {
    const { error: updateError } = await supabase
      .from("obligations")
      .update({
        status: "cancelled",
        reminders_paused: true,
      })
      .eq("id", existing.id)
      .eq("workspace_id", ctx.workspace.id);

    if (updateError) return { error: updateError.message };

    summary = `Cancelled "${existing.title}" (Cycle ${existing.current_cycle_number})`;
    successMsg = "Marked as cancelled and future reminders stopped.";
  }

  await supabase.from("activity_logs").insert({
    workspace_id: ctx.workspace.id,
    actor_user_id: ctx.user.id,
    entity_type: "obligation",
    entity_id: existing.id,
    action: outcome,
    summary,
  });

  revalidatePath("/dashboard");
  revalidatePath("/obligations");
  revalidatePath(`/obligations/${existing.id}`);
  if (existing.asset_id) revalidatePath(`/assets/${existing.asset_id}`);

  return {
    error: null,
    message: successMsg,
    completedTick: (prevState.completedTick ?? 0) + 1,
  };
}

export async function toggleRemindersPause(
  obligationId: string,
  currentlyPaused: boolean
): Promise<void> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return;
  if (ctx.role !== "owner" && ctx.role !== "admin") return;

  const nextPaused = !currentlyPaused;
  const supabase = await createClient();
  const { data: ob } = await supabase
    .from("obligations")
    .update({ reminders_paused: nextPaused })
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
      action: nextPaused ? "reminders_paused" : "reminders_resumed",
      summary: `${nextPaused ? "Paused" : "Resumed"} reminders for "${ob.title}"`,
    });
  }

  revalidatePath(`/obligations/${obligationId}`);
  revalidatePath("/dashboard");
}

export async function archiveObligation(obligationId: string): Promise<void> {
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