import { Suspense } from "react";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { RecordLegalAcceptanceButton } from "@/components/record-legal-acceptance-button";

type AcceptanceRow = {
  id: string;
  document_type: string;
  document_version: string;
  acceptance_method: string;
  accepted_at: string;
};

const LABELS: Record<string, string> = {
  terms_of_service: "Terms of Service",
  privacy_policy: "Privacy Policy",
};

async function LegalRecordsLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.user) return null;

  const admin = createAdminClient();
  const { data } = await admin
    .from("legal_acceptances")
    .select("id, document_type, document_version, acceptance_method, accepted_at")
    .eq("user_id", ctx.user.id)
    .order("accepted_at", { ascending: false });

  const rows = (data ?? []) as AcceptanceRow[];
  const hasCurrentTerms = rows.some(
    (r) => r.document_type === "terms_of_service" && r.document_version === "1.0"
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Legal &amp; Agreement Records
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Review the legal documents governing your workspace and your recorded acceptance log.
        </p>
      </div>

      <section
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[
          { href: "/legal/terms", title: "Terms of Service", meta: "Version 1.0" },
          { href: "/legal/privacy", title: "Privacy Policy", meta: "Version 1.0" },
          { href: "/legal/dpa", title: "Data Processing Addendum", meta: "Version 1.0" },
          { href: "/legal/security", title: "Security & Subprocessors", meta: "Current Overview" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 transition hover:border-[var(--accent-primary)]"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <p className="text-sm font-bold text-[var(--text-primary)]">{item.title}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.meta}</p>
          </Link>
        ))}
      </section>

      {!hasCurrentTerms && (
        <section
          className="space-y-3 rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] p-5 text-[var(--warn-text)]"
        >
          <p className="text-sm font-bold">Record v1.0 Agreement Acceptance</p>
          <p className="text-xs leading-relaxed">
            Your account was created prior to automated clickwrap logging. Review the Terms of
            Service (v1.0) and Privacy Policy (v1.0) above, then record your confirmation below.
          </p>
          <RecordLegalAcceptanceButton />
        </section>
      )}

      <section
        className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Acceptance History ({rows.length})
          </h2>
        </div>

        {rows.length === 0 ? (
          <p className="p-5 text-xs text-[var(--text-secondary)]">
            No acceptance entries recorded for this account yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  <th className="px-5 py-2.5 font-semibold">Document</th>
                  <th className="px-5 py-2.5 font-semibold">Version</th>
                  <th className="px-5 py-2.5 font-semibold">Method</th>
                  <th className="px-5 py-2.5 font-semibold">Timestamp (UTC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3 font-medium text-[var(--text-primary)]">
                      {LABELS[r.document_type] ?? r.document_type}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">v{r.document_version}</td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">{r.acceptance_method}</td>
                    <td className="px-5 py-3 font-mono text-[var(--text-secondary)]">
                      {new Date(r.accepted_at).toISOString().replace("T", " ").slice(0, 19)} UTC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function LegalRecordsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--text-secondary)]">Loading legal records...</p>}>
      <LegalRecordsLoader />
    </Suspense>
  );
}