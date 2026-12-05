import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { ThemeToggle } from "@/components/theme-toggle";

async function HomeGate() {
  const ctx = await getActiveWorkspaceContext();
  if (ctx) {
    redirect(ctx.workspace ? "/dashboard" : "/onboarding");
  }

  return (
    <main
      className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 text-[var(--text-primary)]"
      style={{ backgroundImage: "var(--hero-glow)" }}
    >
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div
        className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 text-center"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
          Atoll Admin
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
          Business Documents. Obligations. Deadlines.
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Track licences, vessel certificates, insurance, leases, and recurring deadlines across your properties and vessels.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/auth/login"
            className="rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Sign in
          </Link>
          <Link
            href="/auth/sign-up"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-secondary)]"
          >
            Create account
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-primary)]" />}>
      <HomeGate />
    </Suspense>
  );
}