"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const TERMS_VERSION = "1.0";
const PRIVACY_VERSION = "1.0";

export function SignUpForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!acceptedLegal) {
      setError("You must accept the Terms of Service and acknowledge the Privacy Policy to continue.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== repeatPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            terms_version: TERMS_VERSION,
            privacy_version: PRIVACY_VERSION,
            acceptance_method: "signup_clickwrap",
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      setSubmittedEmail(email.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account right now.");
    } finally {
      setIsLoading(false);
    }
  }

  if (submittedEmail) {
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-xl border border-[var(--ok-border)] bg-[var(--ok-bg)] p-5 text-sm text-[var(--ok-text)]">
          <p className="font-bold">Confirm your email address</p>
          <p className="mt-1.5 text-xs leading-relaxed">
            We sent a confirmation link to <strong>{submittedEmail}</strong>. Open that link to
            verify your account, then sign in to set up your workspace.
          </p>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Your acceptance of Terms of Service v{TERMS_VERSION} and Privacy Policy v{PRIVACY_VERSION}{" "}
          has been recorded.
        </p>
        <Link
          href="/auth/login"
          className="inline-block rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSignUp} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3 text-xs text-[var(--danger-text)]">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-xs font-medium text-[var(--text-secondary)]">
          Work Email *
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-xs font-medium text-[var(--text-secondary)]">
          Password (minimum 8 characters) *
        </label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="repeat-password"
          className="block text-xs font-medium text-[var(--text-secondary)]"
        >
          Confirm Password *
        </label>
        <input
          id="repeat-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={repeatPassword}
          onChange={(e) => setRepeatPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        />
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={acceptedLegal}
            onChange={(e) => setAcceptedLegal(e.target.checked)}
            required
            className="mt-0.5 h-4 w-4 shrink-0 rounded border"
          />
          <span>
            I agree to the{" "}
            <Link
              href="/legal/terms"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--accent-primary)] underline"
            >
              Terms of Service (v{TERMS_VERSION})
            </Link>{" "}
            and acknowledge the{" "}
            <Link
              href="/legal/privacy"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--accent-primary)] underline"
            >
              Privacy Policy (v{PRIVACY_VERSION})
            </Link>
            , including that Atoll Admin is an administrative aid only and does not provide legal
            or regulatory compliance advice.
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading || !acceptedLegal}
        className="w-full rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Creating account..." : "Create Free Pilot Account"}
      </button>

      <p className="text-center text-xs text-[var(--text-secondary)]">
        Already have an account?{" "}
        <Link href="/auth/login" className="font-semibold text-[var(--accent-primary)] underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
