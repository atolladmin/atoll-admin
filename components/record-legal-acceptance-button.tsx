"use client";

import { useState, useTransition } from "react";
import { confirmCurrentLegalTerms } from "@/app/(app)/legal-records/actions";

export function RecordLegalAcceptanceButton() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleConfirm() {
    setError(null);
    startTransition(async () => {
      const res = await confirmCurrentLegalTerms();
      if (res.error) setError(res.error);
    });
  }

  return (
    <div className="space-y-2">
      {error && (
        <p className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-2.5 text-xs text-[var(--danger-text)]">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={handleConfirm}
        className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Recording..." : "Confirm & Record Acceptance (v1.0)"}
      </button>
    </div>
  );
}
