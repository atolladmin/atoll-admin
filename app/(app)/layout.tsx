import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { AppShell } from "@/components/app-shell";

async function ProtectedShell({ children }: { children: React.ReactNode }) {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx) redirect("/auth/login");
  if (!ctx.workspace) redirect("/onboarding");

  return (
    <AppShell
      workspaceName={ctx.workspace.name}
      role={ctx.role ?? "viewer"}
      userEmail={ctx.user.email}
    >
      {children}
    </AppShell>
  );
}

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] text-sm text-[var(--text-secondary)]">
          Loading workspace...
        </div>
      }
    >
      <ProtectedShell>{children}</ProtectedShell>
    </Suspense>
  );
}