import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function toIcsDate(dateStr: string): string {
  return dateStr.replace(/-/g, "");
}

function nextDayIcsDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  const yyyy = String(dt.getUTCFullYear()).padStart(4, "0");
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yyyy}${mm}${dd}`;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  if (!token || token.length < 16) {
    return new NextResponse("Invalid calendar token", { status: 400 });
  }

  const admin = createAdminClient();
  const { data: workspace } = await admin
    .from("workspaces")
    .select("id, name, timezone")
    .eq("ics_token", token)
    .maybeSingle();

  if (!workspace) {
    return new NextResponse("Calendar feed not found", { status: 404 });
  }

  const [obRes, assetRes] = await Promise.all([
    admin
      .from("obligations")
      .select(
        "id, asset_id, title, category, primary_due_date, primary_due_type, notice_deadline, evidence_location, reference_number"
      )
      .eq("workspace_id", workspace.id)
      .eq("status", "active")
      .not("primary_due_date", "is", null),
    admin
      .from("assets")
      .select("id, name")
      .eq("workspace_id", workspace.id),
  ]);

  const assetMap = new Map(
    ((assetRes.data ?? []) as { id: string; name: string }[]).map((a) => [a.id, a.name])
  );
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Atoll Admin//Obligations Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcs(`Atoll Admin - ${workspace.name}`)}`,
    `X-WR-TIMEZONE:${escapeIcs(workspace.timezone || "Indian/Maldives")}`,
  ];

  type ObRow = {
    id: string;
    asset_id: string | null;
    title: string;
    category: string;
    primary_due_date: string | null;
    primary_due_type: string;
    notice_deadline: string | null;
    evidence_location: string | null;
    reference_number: string | null;
  };

  for (const ob of (obRes.data ?? []) as ObRow[]) {
    const assetName = ob.asset_id ? assetMap.get(ob.asset_id) ?? "Asset" : "Company-Wide";
    const detailLink = appUrl ? `${appUrl}/obligations/${ob.id}` : "";
    const descParts = [
      `Asset: ${assetName}`,
      `Category: ${ob.category}`,
      ob.reference_number ? `Ref #: ${ob.reference_number}` : null,
      ob.evidence_location ? `Evidence: ${ob.evidence_location}` : null,
      detailLink ? `Open in Atoll Admin: ${detailLink}` : null,
    ].filter(Boolean);

    if (ob.primary_due_date) {
      lines.push(
        "BEGIN:VEVENT",
        `UID:due-${ob.id}@atolladmin`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${toIcsDate(ob.primary_due_date)}`,
        `DTEND;VALUE=DATE:${nextDayIcsDate(ob.primary_due_date)}`,
        `SUMMARY:${escapeIcs(`${ob.title} (${assetName})`)}`,
        `DESCRIPTION:${escapeIcs(descParts.join("\n"))}`,
        "END:VEVENT"
      );
    }

    if (ob.notice_deadline) {
      lines.push(
        "BEGIN:VEVENT",
        `UID:notice-${ob.id}@atolladmin`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${toIcsDate(ob.notice_deadline)}`,
        `DTEND;VALUE=DATE:${nextDayIcsDate(ob.notice_deadline)}`,
        `SUMMARY:${escapeIcs(`[Notice Deadline] ${ob.title} (${assetName})`)}`,
        `DESCRIPTION:${escapeIcs(`Cancellation / Non-Renewal Notice Deadline\n${descParts.join("\n")}`)}`,
        "END:VEVENT"
      );
    }
  }

  lines.push("END:VCALENDAR");

  return new NextResponse(lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="atoll-admin-deadlines.ics"',
      "Cache-Control": "no-store",
    },
  });
}