import { AuthShell } from "@/components/auth-shell";
import { SignUpForm } from "@/components/sign-up-form";

export default function SignUpPage() {
  return (
    <AuthShell maxWidthClass="max-w-md">
      <div
        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 sm:p-7"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
            Early Access Pilot
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Create your workspace
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            No credit card required. Export your full register to CSV at any time.
          </p>
        </div>
        <SignUpForm />
      </div>
    </AuthShell>
  );
}