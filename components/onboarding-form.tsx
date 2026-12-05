"use client";

import { useActionState, useState } from "react";
import { completeOnboarding } from "@/app/onboarding/actions";
import {
  ASSET_TYPE_LABELS,
  TEMPLATE_DISCLAIMER,
  TEMPLATE_PACKS,
  TIMEZONE_OPTIONS,
  type TemplatePackId,
} from "@/lib/templates";

export function OnboardingForm({ userEmail }: { userEmail: string }) {
  const [state, formAction, pending] = useActionState(completeOnboarding, {
    error: null,
  });
  const [selectedPack, setSelectedPack] = useState<TemplatePackId>("maldives_guesthouse");
  const currentPack =
    TEMPLATE_PACKS.find((p) => p.id === selectedPack) ?? TEMPLATE_PACKS[0];

  return (
    <form action={formAction} className="space-y-6 rounded-xl border bg-white p-6 shadow-sm text-slate-900">
      <div className="border-b pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Atoll Admin — Workspace Setup
        </p>
        <h1 className="mt-1 text-2xl font-bold">Set up your workspace</h1>
        <p className="mt-1 text-sm text-slate-600">
          Signed in as <span className="font-medium">{userEmail}</span>. Takes under 2 minutes.
        </p>
      </div>

      {state.error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="workspaceName" className="block text-sm font-medium text-slate-700">
            Business / Workspace Name *
          </label>
          <input
            id="workspaceName"
            name="workspaceName"
            required
            placeholder="e.g., Coral Breeze Operations"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="timezone" className="block text-sm font-medium text-slate-700">
            Workspace Time Zone *
          </label>
          <select
            id="timezone"
            name="timezone"
            defaultValue="Indian/Maldives"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          >
            {TIMEZONE_OPTIONS.map((tz) => (
              <option key={tz.value} value={tz.value}>
                {tz.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-slate-700">
          Choose a Starter Pack (Optional)
        </p>
        <input type="hidden" name="templateId" value={selectedPack} />
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {TEMPLATE_PACKS.map((pack) => {
            const active = pack.id === selectedPack;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => setSelectedPack(pack.id)}
                className={`rounded-lg border p-3 text-left transition ${
                  active
                    ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                    : "border-slate-200 hover:border-slate-400"
                }`}
              >
                <p className="text-sm font-semibold">{pack.name}</p>
                <p className="mt-1 text-xs text-slate-600">{pack.description}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-2 rounded-md bg-slate-50 p-2.5 text-xs text-slate-600">
          {TEMPLATE_DISCLAIMER}
        </p>
      </div>

      <div className="grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstAssetName" className="block text-sm font-medium text-slate-700">
            First Property, Vessel, or Asset (Optional)
          </label>
          <input
            id="firstAssetName"
            name="firstAssetName"
            placeholder={currentPack.assetPlaceholder}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="firstAssetType" className="block text-sm font-medium text-slate-700">
            Asset Type
          </label>
          <select
            id="firstAssetType"
            name="firstAssetType"
            key={currentPack.defaultAssetType}
            defaultValue={currentPack.defaultAssetType}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          >
            {Object.entries(ASSET_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-slate-600">
        <input
          type="checkbox"
          name="acceptedDisclaimer"
          required
          className="mt-0.5 h-4 w-4 rounded border-slate-300"
        />
        <span>
          I understand Atoll Admin is an administrative record-keeping and reminder tool. It does not provide legal, tax, or regulatory advice, and my business remains responsible for verifying and meeting all deadlines.
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {pending ? "Creating your workspace..." : "Create Workspace & Open Dashboard"}
      </button>
    </form>
  );
}