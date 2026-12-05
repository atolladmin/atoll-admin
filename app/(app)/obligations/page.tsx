import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import { formatDateShort } from "@/lib/dates";

type ObligationRow = {
  id: string;
  asset_id: string | null;
  title: string;
  category: string;
  status: string;
  primary_due_date: string | null;
  evidence_location: string | null;
};

async function ObligationsRegister() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const supabase = await createClient();
  const [obRes, assetRes] = await Promise.all([
    supabase
      .from("obligations")
      .select("id, asset_id, title, category, status, primary_due_date, evidence_location")
      .eq("workspace_id", ctx.workspace.id)
      .order("primary_due_date", { ascending: true, nullsFirst: false }),
    supabase.from("assets").select("id, name").eq("workspace_id", ctx.workspace.id),
  ]);

  const obligations = (obRes.data ?? []) as ObligationRow[];
  const assetMap = new Map<string, string>(
    ((assetRes.data ?? []) as { id: string; name: string }[]).map((a) => [a.id, a.name])
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Obligations Register</h1>
        <p className="text-sm text-slate-600">
          Showing {obligations.length} obligations for {ctx.workspace.name}. Full Add/Edit forms and filters arrive next in Milestone 4.4.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Obligation</th>
              <th className="px-4 py-3">Asset</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {obligations.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{item.title}</p>
                  {item.evidence_location && (
                    <p className="text-xs text-slate-500">{item.evidence_location}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {item.asset_id ? assetMap.get(item.asset_id) ?? "Asset" : "Company-Wide"}
                </td>
                <td className="px-4 py-3 text-slate-600">{item.category}</td>
                <td className="px-4 py-3 text-slate-700">{formatDateShort(item.primary_due_date)}</td>
                <td className="px-4 py-3">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ObligationsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading obligations...</p>}>
      <ObligationsRegister />
    </Suspense>
  );
}