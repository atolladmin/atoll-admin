import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { OnboardingForm } from "@/components/onboarding-form";
import { ThemeToggle } from "@/components/theme-toggle";

async function OnboardingGate() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx) redirect("/auth/login");
  if (ctx.workspace) redirect("/dashboard");

  return <OnboardingForm userEmail={ctx.user.email} />;
}

export default function OnboardingPage() {
  return (
    <main
      className="relative min-h-screen bg-[var(--bg-primary)] px-4 py-10 text-[var(--text-primary)]"
      style={{ backgroundImage: "var(--hero-glow)" }}
    >
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="mx-auto max-w-2xl">
        <Suspense
          fallback={
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-8 text-sm text-[var(--text-secondary)]">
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