"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";

export type FeedbackActionState = {
  error: string | null;
  message?: string | null;
};

const VALID_CATEGORIES = new Set(["bug", "workflow_friction", "feature_idea", "other"]);

export async function submitProductFeedback(
  _prevState: FeedbackActionState,
  formData: FormData
): Promise<FeedbackActionState> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace || !ctx.user) {
    return { error: "Please sign in to submit feedback." };
  }

  const rawCategory = String(formData.get("category") ?? "feature_idea").trim();
  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "feature_idea";
  const area = String(formData.get("area") ?? "general").trim().slice(0, 80) || "general";
  const message = String(formData.get("message") ?? "").trim().slice(0, 3000);

  if (message.length < 10) {
    return { error: "Please include at least 10 characters describing your suggestion or issue." };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("feature_feedback").insert({
    workspace_id: ctx.workspace.id,
    user_id: ctx.user.id,
    user_email: ctx.user.email ?? null,
    category,
    area,
    message,
  });

  if (error) {
    return { error: "Could not save your feedback right now. Please try again shortly." };
  }

  revalidatePath("/feedback");
  return {
    error: null,
    message: "Thank you. Your feedback has been logged for review.",
  };
}