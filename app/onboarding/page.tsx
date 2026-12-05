import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { OnboardingForm } from "@/components/onboarding-form";

async function OnboardingGate() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx) redirect("/auth/login");
  if (ctx.workspace) redirect("/dashboard");

  return <OnboardingForm userEmail={ctx.user.email} />;
}

export default function OnboardingPage() {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <Suspense
          fallback={
            <div className="rounded-xl border bg-white p-8 text-sm text-slate-500">
              Loading workspace setup...
            </div>
          }
        >
          <OnboardingGate />
        </Suspense>
      </div>
    </main>
  );
}