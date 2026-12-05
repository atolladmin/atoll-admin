import { Suspense } from "react";
import Link from "next/link";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { getWorkspaceAssetsAndMembers } from "@/lib/obligations.server";
import { ObligationForm } from "@/components/obligation-form";

async function NewObligationLoader({
  searchParams,
}: {
  searchParams: Promise<{ assetId?: string }>;
}) {
  const [{ assetId }, ctx] = await Promise.all([
    searchParams,
    getActiveWorkspaceContext(),
  ]);

  if (!ctx?.workspace) return null;

  if (ctx.role !== "owner" && ctx.role !== "admin") {
    return (
      <div className="rounded-xl border bg-white p-6 text-sm text-slate-600">
        Viewers have read-only access and cannot create obligations.{" "}
        <Link href="/obligations" className="underline">
          Back to Obligations
        </Link>
      </div>
    );
  }

  const { assets, members } = await getWorkspaceAssetsAndMembers(ctx.workspace.id);

  return (
    <ObligationForm
      assets={assets}
      members={members}
      currentUserId={ctx.user.id}
      defaultAssetId={assetId ?? null}
    />
  );
}

export default function NewObligationPage({
  searchParams,
}: {
  searchParams: Promise<{ assetId?: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading form...</p>}>
      <NewObligationLoader searchParams={searchParams} />
    </Suspense>
  );
}