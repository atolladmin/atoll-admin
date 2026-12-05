import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

async function ObligationsList() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Atoll Admin — PoC</h1>
        <p className="text-sm text-gray-600">
          You are not signed in. Go back to the home page and sign in as{" "}
          <code>owner.a@test.local</code> or <code>owner.b@test.local</code>.
        </p>
        <Link
          href="/"
          className="inline-block rounded bg-black px-4 py-2 text-sm text-white"
        >
          Go to Home / Sign In
        </Link>
      </div>
    );
  }

  const { data: obligations, error } = await supabase
    .from("obligations")
    .select(
      "id, title, asset_name, category, primary_due_date, status, evidence_location"
    )
    .order("primary_due_date", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Atoll Admin — Obligations PoC</h1>
          <p className="text-sm text-gray-600">Signed in as: {user.email}</p>
        </div>
        <Link href="/" className="text-sm underline">
          Back to Home
        </Link>
      </div>

      {error && (
        <div className="rounded border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          Database error: {error.message}
        </div>
      )}

      <div className="space-y-3">
        {obligations?.map((item) => (
          <div key={item.id} className="rounded-lg border p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{item.title}</h2>
              <span className="rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
                Due: {item.primary_due_date}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-600">
              Asset: {item.asset_name} • Category: {item.category}
            </p>
            {item.evidence_location && (
              <p className="mt-1 text-xs text-gray-500">
                Evidence: {item.evidence_location}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ObligationsPocPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <Suspense
        fallback={<p className="text-sm text-gray-500">Loading obligations...</p>}
      >
        <ObligationsList />
      </Suspense>
    </main>
  );
}