import Link from "next/link";
import { SignUpForm } from "@/components/sign-up-form";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SignUpPage() {
  return (
    <main
      className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 py-12 text-[var(--text-primary)]"
      style={{ backgroundImage: "var(--hero-glow)" }}
    >
      <div className="absolute left-4 top-4">
        <Link
          href="/"
          className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          &larr; Back to Atoll Admin
        </Link>
      </div>
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-7"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
            Early Access Pilot
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[var(--text-primary)]">
            Create your workspace
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            No credit card required. Export your register to CSV at any time.
          </p>
        </div>

        <SignUpForm />
      </div>
    </main>
  );
}