"use client";

import { useActionState, useState, useTransition } from "react";
import {
  inviteTeamMember,
  removeMember,
  revokeInvitation,
  updateMemberRole,
} from "@/app/(app)/team/actions";

export type TeamMemberItem = {
  userId: string;
  fullName: string;
  email: string;
  role: string;
};

export type PendingInviteItem = {
  id: string;
  email: string;
  role: string;
  token: string;
  expiresAt: string;
};

export function TeamManager({
  workspaceName,
  currentUserId,
  currentUserRole,
  members,
  pendingInvites,
  appUrl,
}: {
  workspaceName: string;
  currentUserId: string;
  currentUserRole: string;
  members: TeamMemberItem[];
  pendingInvites: PendingInviteItem[];
  appUrl: string;
}) {
  const canManage = currentUserRole === "owner" || currentUserRole === "admin";
  const [inviteState, inviteAction, inviting] = useActionState(inviteTeamMember, {
    error: null,
    message: null,
    inviteUrl: null,
  });

  const [opError, setOpError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();

  function handleRoleChange(userId: string, nextRole: string) {
    setOpError(null);
    startTransition(async () => {
      const res = await updateMemberRole(userId, nextRole);
      if (res.error) setOpError(res.error);
    });
  }

  function handleRemove(userId: string) {
    setOpError(null);
    startTransition(async () => {
      const res = await removeMember(userId);
      if (res.error) setOpError(res.error);
    });
  }

  function handleRevoke(inviteId: string) {
    setOpError(null);
    startTransition(async () => {
      const res = await revokeInvitation(inviteId);
      if (res.error) setOpError(res.error);
    });
  }

  async function copyText(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Team & Roles</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage who can view, edit, and renew obligations inside {workspaceName}.
        </p>
      </div>

      {/* Role Guide */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { role: "Owner", desc: "Full access, member roles, workspace settings, and billing." },
          { role: "Admin", desc: "Create/edit assets & obligations, record renewals, invite team." },
          { role: "Viewer", desc: "Read-only access to dashboard, calendar, and obligation records." },
        ].map((item) => (
          <div
            key={item.role}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4"
            style={{ boxShadow: "var(--card-shadow)" }}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
              {item.role}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.desc}</p>
          </div>
        ))}
      </div>

      {opError && (
        <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-sm text-[var(--danger-text)]">
          {opError}
        </div>
      )}

      {/* Invite Form */}
      {canManage && (
        <section
          className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Invite a Teammate
          </h2>

          {inviteState.error && (
            <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
              {inviteState.error}
            </div>
          )}

          {inviteState.inviteUrl && (
            <div className="space-y-2 rounded-lg border border-[var(--ok-border)] bg-[var(--ok-bg)] p-3.5 text-xs text-[var(--ok-text)]">
              <p className="font-semibold">{inviteState.message}</p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteState.inviteUrl}
                  className="min-w-[220px] flex-1 rounded-md border px-2.5 py-1.5 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => copyText("latest-invite", inviteState.inviteUrl!)}
                  className="rounded-md bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                >
                  {copiedId === "latest-invite" ? "Copied!" : "Copy Invite Link"}
                </button>
              </div>
            </div>
          )}

          <form action={inviteAction} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Teammate Email *
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="operations@company.com"
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div className="w-40">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Role
              </label>
              <select
                name="role"
                defaultValue="admin"
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              >
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
                {currentUserRole === "owner" && <option value="owner">Owner</option>}
              </select>
            </div>

            <button
              type="submit"
              disabled={inviting}
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-60"
            >
              {inviting ? "Creating..." : "Create Invite"}
            </button>
          </form>
        </section>
      )}

      {/* Active Members */}
      <section
        className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Members ({members.length})
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {members.map((m) => {
            const isSelf = m.userId === currentUserId;
            return (
              <div
                key={m.userId}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
              >
                <div>
                  <p className="font-medium text-[var(--text-primary)]">
                    {m.fullName} {isSelf && <span className="text-xs text-[var(--accent-secondary)]">(You)</span>}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{m.email}</p>
                </div>

                <div className="flex items-center gap-2.5">
                  {canManage ? (
                    <select
                      value={m.role}
                      disabled={busy || (m.role === "owner" && currentUserRole !== "owner")}
                      onChange={(e) => handleRoleChange(m.userId, e.target.value)}
                      className="rounded-lg border px-2.5 py-1 text-xs capitalize disabled:opacity-60"
                    >
                      <option value="owner" disabled={currentUserRole !== "owner"}>
                        owner
                      </option>
                      <option value="admin">admin</option>
                      <option value="viewer">viewer</option>
                    </select>
                  ) : (
                    <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs capitalize text-[var(--text-secondary)]">
                      {m.role}
                    </span>
                  )}

                  {canManage && !isSelf && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRemove(m.userId)}
                      className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1 text-xs font-medium text-[var(--danger-text)] hover:opacity-90 disabled:opacity-60"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pending Invitations */}
      {canManage && pendingInvites.length > 0 && (
        <section
          className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
          style={{ boxShadow: "var(--card-shadow)" }}
        >
          <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Pending Invitations ({pendingInvites.length})
            </h2>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {pendingInvites.map((inv) => {
              const link = `${appUrl}/invite/${inv.token}`;
              return (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{inv.email}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Role: <span className="capitalize">{inv.role}</span> • Expires{" "}
                      {new Date(inv.expiresAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(inv.id, link)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                    >
                      {copiedId === inv.id ? "Copied!" : "Copy Link"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRevoke(inv.id)}
                      className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1 text-xs font-medium text-[var(--danger-text)]"
                    >
                      Revoke
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
