import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { AcceptInviteButton } from "@/components/accept-invite-button";
import { ThemeToggle } from "@/components/theme-toggle";

async function InviteContent({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const admin = createAdminClient();

  const { data: invite } = await admin
    .from("workspace_invitations")
    .select("id, workspace_id, email, role, status, expires_at")
    .eq("token", token)
    .maybeSingle();

  if (!invite || invite.status !== "pending") {
    return (
      <div className="space-y-3 text-center">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Invitation Unavailable</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          This invite link is invalid, revoked, or already accepted.
        </p>
        <Link
          href="/dashboard"
          className="inline-block rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)]"
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  const isExpired = new Date(invite.expires_at).getTime() < Date.now();
  const { data: ws } = await admin
    .from("workspaces")
    .select("name")
    .eq("id", invite.workspace_id)
    .single();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="space-y-5 text-center">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
          Atoll Admin Invitation
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
          Join {ws?.name ?? "Workspace"}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Invited email: <strong className="text-[var(--text-primary)]">{invite.email}</strong> • Role:{" "}
          <span className="capitalize font-semibold text-[var(--text-primary)]">{invite.role}</span>
        </p>
      </div>

      {isExpired ? (
        <p className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
          This invitation has expired. Ask your workspace admin to generate a fresh link.
        </p>
      ) : user ? (
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Signed in as <strong className="text-[var(--text-primary)]">{user.email}</strong>
          </p>
          <AcceptInviteButton token={token} />
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Sign in or create an account first, then revisit this invite link to join the workspace.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href="/auth/login"
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)]"
            >
              Sign in
            </Link>
            <Link
              href="/auth/sign-up"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)]"
            >
              Create account
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <main
      className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 text-[var(--text-primary)]"
      style={{ backgroundImage: "var(--hero-glow)" }}
    >
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div
        className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-7"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <Suspense fallback={<p className="text-sm text-[var(--text-secondary)]">Loading invitation...</p>}>
          <InviteContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}
