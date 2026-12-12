"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";

export async function confirmCurrentLegalTerms(): Promise<{ error: string | null }> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.user) return { error: "Please sign in first." };

  const admin = createAdminClient();
  const { error } = await admin.from("legal_acceptances").insert([
    {
      user_id: ctx.user.id,
      email: ctx.user.email ?? null,
      document_type: "terms_of_service",
      document_version: "1.0",
      acceptance_method: "in_app_confirmation",
    },
    {
      user_id: ctx.user.id,
      email: ctx.user.email ?? null,
      document_type: "privacy_policy",
      document_version: "1.0",
      acceptance_method: "in_app_confirmation",
    },
  ]);

  if (error) return { error: error.message };

  revalidatePath("/legal-records");
  return { error: null };
}