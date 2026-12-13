import { Suspense } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";

async function ErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  const params = await searchParams;

  return (
    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
      {params?.error
        ? `Authentication error: ${params.error}`
        : "An unexpected authentication error occurred. Please try signing in again."}
    </p>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>;
}) {
  return (
    <AuthShell maxWidthClass="max-w-sm">
      <div
        className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="flex items-center gap-2.5 text-[var(--danger-text)]">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <h1 className="text-lg font-bold text-[var(--text-primary)]">
            Something went wrong
          </h1>
        </div>
        <Suspense
          fallback={<p className="text-xs text-[var(--text-secondary)]">Loading details...</p>}
        >
          <ErrorContent searchParams={searchParams} />
        </Suspense>
        <div className="pt-2">
          <Link
            href="/auth/login"
            className="inline-flex w-full items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
          >
            Return to Sign In
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}