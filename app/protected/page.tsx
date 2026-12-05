import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getActiveWorkspaceContext } from "@/lib/workspace";

async function ProtectedRedirect(): Promise<null> {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx) return redirect("/auth/login");
  if (!ctx.workspace) return redirect("/onboarding");
  return redirect("/dashboard");
}

export default function ProtectedPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-slate-500">Redirecting...</p>}>
      <ProtectedRedirect />
    </Suspense>
  );
}