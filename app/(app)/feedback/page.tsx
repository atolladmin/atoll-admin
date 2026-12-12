import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { FeedbackForm } from "@/components/feedback-form";

type FeedbackRow = {
  id: string;
  category: string;
  area: string;
  message: string;
  status: string;
  created_at: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  feature_idea: "Feature Request",
  workflow_friction: "Workflow Friction",
  bug: "Bug Report",
  other: "Other",
};

async function FeedbackLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.user) return null;

  const admin = createAdminClient();
  const { data } = await admin
    .from("feature_feedback")
    .select("id, category, area, message, status, created_at")
    .eq("user_id", ctx.user.id)
    .order("created_at", { ascending: false })
    .limit(25);

  const rows = (data ?? []) as FeedbackRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Product Feedback</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Share workflow friction, bugs, or feature ideas directly with the Atoll Admin team.
          Submissions are private to your account and help shape upcoming releases.
        </p>
      </div>

      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <FeedbackForm />
      </section>

      <section
        className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Your Recent Submissions ({rows.length})
          </h2>
        </div>

        {rows.length === 0 ? (
          <p className="p-5 text-xs text-[var(--text-secondary)]">
            No feedback submitted yet.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {rows.map((item) => (
              <li key={item.id} className="space-y-1.5 px-5 py-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-semibold text-[var(--text-primary)]">
                      {CATEGORY_LABELS[item.category] ?? item.category}
                    </span>
                    <span className="text-[var(--text-secondary)]">{item.area}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {item.created_at.replace("T", " ").slice(0, 16)} UTC
                  </span>
                </div>
                <p className="leading-relaxed text-[var(--text-primary)]">{item.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--text-secondary)]">Loading feedback...</p>}>
      <FeedbackLoader />
    </Suspense>
  );
}