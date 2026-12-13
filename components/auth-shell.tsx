import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function AuthShell({
  children,
  maxWidthClass = "max-w-md",
}: {
  children: ReactNode;
  maxWidthClass?: string;
}) {
  return (
    <div
      className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]"
      style={{ backgroundImage: "var(--hero-glow)" }}
    >
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center">
          <BrandLogo compact />
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to site</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className={`w-full ${maxWidthClass}`}>{children}</div>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 py-5 text-center text-[11px] text-[var(--text-secondary)] sm:px-6">
        <p>
          Atoll Admin is an administrative aid only. Review our{" "}
          <Link href="/legal/terms" className="underline hover:text-[var(--text-primary)]">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/legal/privacy" className="underline hover:text-[var(--text-primary)]">
            Privacy Policy
          </Link>
          .
        </p>
      </footer>
    </div>
  );
}