"use client";

import { useState, useTransition } from "react";
import { acceptWorkspaceInvitation } from "@/app/invite/[token]/actions";

export function AcceptInviteButton({ token }: { token: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleAccept() {
    setError(null);
    startTransition(async () => {
      const res = await acceptWorkspaceInvitation(token);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
          {error}
        </div>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={handleAccept}
        className="w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Joining workspace..." : "Accept Invitation & Join Workspace"}
      </button>
    </div>
  );
}
