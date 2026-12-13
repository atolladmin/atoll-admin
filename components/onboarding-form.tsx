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
    <form
      action={formAction}
      className="space-y-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 text-[var(--text-primary)]"
      style={{ boxShadow: "var(--card-shadow)" }}
    >
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-secondary)]">
          Atoll Admin - Workspace Setup
        </p>
        <h1 className="mt-1 text-2xl font-bold">Set up your workspace</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Signed in as <span className="font-medium text-[var(--text-primary)]">{userEmail}</span>. Takes under 2 minutes.
        </p>
      </div>

      {state.error && (
        <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-sm text-[var(--danger-text)]">
          {state.error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="workspaceName" className="block text-sm font-medium text-[var(--text-primary)]">
            Business / Workspace Name *
          </label>
          <input
            id="workspaceName"
            name="workspaceName"
            required
            placeholder="e.g., Coral Breeze Operations"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="timezone" className="block text-sm font-medium text-[var(--text-primary)]">
            Workspace Time Zone *
          </label>
          <select
            id="timezone"
            name="timezone"
            defaultValue="Indian/Maldives"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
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
        <p className="text-sm font-medium text-[var(--text-primary)]">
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
                    ? "border-[var(--accent-primary)] bg-[var(--bg-elevated)] ring-1 ring-[var(--accent-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--accent-secondary)]"
                }`}
              >
                <p className="text-sm font-semibold text-[var(--text-primary)]">{pack.name}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{pack.description}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--text-secondary)]">
          {TEMPLATE_DISCLAIMER}
        </p>
      </div>

      <div className="grid gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstAssetName" className="block text-sm font-medium text-[var(--text-primary)]">
            First Property, Vessel, or Asset (Optional)
          </label>
          <input
            id="firstAssetName"
            name="firstAssetName"
            placeholder={currentPack.assetPlaceholder}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="firstAssetType" className="block text-sm font-medium text-[var(--text-primary)]">
            Asset Type
          </label>
          <select
            id="firstAssetType"
            name="firstAssetType"
            key={currentPack.defaultAssetType}
            defaultValue={currentPack.defaultAssetType}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          >
            {Object.entries(ASSET_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
        <input
          type="checkbox"
          name="acceptedDisclaimer"
          required
          className="mt-0.5 h-4 w-4 rounded"
        />
        <span>
          I understand Atoll Admin is an administrative record-keeping and reminder tool. It does not provide legal, tax, or regulatory advice, and my business remains responsible for verifying and meeting all deadlines.
        </span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Creating your workspace..." : "Create Workspace & Open Dashboard"}
      </button>
    </form>
  );
}
