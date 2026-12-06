import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getWorkspaceAssetsAndMembers } from "@/lib/obligations.server";
import { getTodayInTimezone } from "@/lib/dates";

function csvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  const [obRes, lookup] = await Promise.all([
    supabase
      .from("obligations")
      .select(
        "title, asset_id, category, status, primary_due_date, primary_due_type, notice_deadline, effective_date, inspection_date, payment_date, payment_amount, payment_currency, counterparty_name, authority_name, reference_number, evidence_location, assigned_to, current_cycle_number, recurrence_mode, recurrence_interval, recurrence_unit"
      )
      .eq("workspace_id", ctx.workspace.id)
      .order("primary_due_date", { ascending: true, nullsFirst: false }),
    getWorkspaceAssetsAndMembers(ctx.workspace.id),
  ]);

  const assetMap = new Map(lookup.assets.map((a) => [a.id, a.name]));
  const memberMap = new Map(lookup.members.map((m) => [m.userId, m.fullName]));

  const headers = [
    "Title",
    "Asset",
    "Category",
    "Status",
    "Primary Due Date",
    "Date Type",
    "Notice Deadline",
    "Effective Date",
    "Inspection Date",
    "Payment Date",
    "Amount",
    "Currency",
    "Supplier / Counterparty",
    "Authority",
    "Reference #",
    "Evidence Location",
    "Responsible Owner",
    "Cycle #",
    "Recurrence",
  ];

  const rows = (obRes.data ?? []).map((o) => {
    const recurrence =
      o.recurrence_mode === "one_off"
        ? "One-off"
        : `${o.recurrence_mode} (${o.recurrence_interval ?? 1} ${o.recurrence_unit ?? "years"})`;

    return [
      o.title,
      o.asset_id ? assetMap.get(o.asset_id) ?? "Asset" : "Company-Wide",
      o.category,
      o.status,
      o.primary_due_date ?? "",
      o.primary_due_type ?? "",
      o.notice_deadline ?? "",
      o.effective_date ?? "",
      o.inspection_date ?? "",
      o.payment_date ?? "",
      o.payment_amount ?? "",
      o.payment_currency ?? "",
      o.counterparty_name ?? "",
      o.authority_name ?? "",
      o.reference_number ?? "",
      o.evidence_location ?? "",
      o.assigned_to ? memberMap.get(o.assigned_to) ?? "Unassigned" : "Unassigned",
      o.current_cycle_number,
      recurrence,
    ]
      .map(csvCell)
      .join(",");
  });

  const today = getTodayInTimezone(ctx.workspace.timezone);
  const csvContent = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="atoll-admin-obligations-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}