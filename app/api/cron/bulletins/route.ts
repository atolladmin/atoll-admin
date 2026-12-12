import { NextResponse } from "next/server";
import { runBulletinSweep } from "@/lib/bulletins";

export async function GET(request: Request) {
  const cronSecret = (process.env.CRON_SECRET ?? "").trim().replace(/^["']|["']$/g, "");
  const authHeader = (request.headers.get("authorization") ?? "").trim();
  const providedToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!cronSecret || providedToken !== cronSecret) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await runBulletinSweep({ notify: true });
    return NextResponse.json({ ok: true, ...summary });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Bulletin sweep failed",
      },
      { status: 500 }
    );
  }
}