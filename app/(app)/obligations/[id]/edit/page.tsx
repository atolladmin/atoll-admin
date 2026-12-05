import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getWorkspaceAssetsAndMembers } from "@/lib/obligations.server";
import { ObligationForm, type ExistingObligation } from "@/components/obligation-form";

async function EditObligationLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, ctx] = await Promise.all([params, getActiveWorkspaceContext()]);
  if (!ctx?.workspace) return null;

  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return (
      <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">
        Viewers have read-only access.{" "}
        <Link href="/obligations" className="underline">
          Back to Obligations
        </Link>
      </div>
    );
  }

  const supabase = await createClient();
  const [obRes, lookup] = await Promise.all([
    supabase
      .from("obligations")
      .select(
        "id, asset_id, title, category, description, counterparty_name, authority_name, reference_number, evidence_location, assigned_to, status, effective_date, primary_due_date, primary_due_type, notice_deadline, inspection_date, payment_date, payment_amount, payment_currency, recurrence_mode, recurrence_interval, recurrence_unit, reminder_days_before, reminders_paused, notify_email, notify_telegram"
      )
      .eq("id", id)
      .eq("workspace_id", ctx.workspace.id)
      .single(),
    getWorkspaceAssetsAndMembers(ctx.workspace.id),
  ]);

  if (!obRes.data) {
    return (
      <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">
        Obligation not found.{" "}
        <Link href="/obligations" className="underline">
          Back to Obligations
        </Link>
      </div>
    );
  }

  return (
    <ObligationForm
      assets={lookup.assets}
      members={lookup.members}
      currentUserId={ctx.user.id}
      existing={obRes.data as ExistingObligation}
    />
  );
}

export default function EditObligationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading obligation...</p>}>
      <EditObligationLoader params={params} />
    </Suspense>
  );
}