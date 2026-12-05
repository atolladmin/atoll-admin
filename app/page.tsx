import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getActiveWorkspaceContext } from "@/lib/workspace";

async function HomeGate() {
  const ctx = await getActiveWorkspaceContext();
  if (ctx) {
    redirect(ctx.workspace ? "/dashboard" : "/onboarding");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-slate-900">
      <div className="w-full max-w-md rounded-xl border bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Atoll Admin
        </p>
        <h1 className="mt-2 text-2xl font-bold">
          Business Documents. Obligations. Deadlines.
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Track licences, vessel certificates, insurance, leases, and recurring deadlines across your properties and vessels.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/auth/login"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Sign in
          </Link>
          <Link
            href="/auth/sign-up"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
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
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <HomeGate />
    </Suspense>
  );
}