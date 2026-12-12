import Link from "next/link";

export function AppLegalFooter() {
  return (
    <footer className="mt-10 border-t border-[var(--border-subtle)] pt-4 text-[11px] text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          Administrative aid only. Always verify statutory deadlines independently.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/feedback" className="hover:text-[var(--text-primary)] hover:underline">
            Send Feedback
          </Link>
          <Link href="/legal-records" className="hover:text-[var(--text-primary)] hover:underline">
            Your Legal Record
          </Link>
          <Link href="/legal/terms" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)] hover:underline">
            Terms
          </Link>
          <Link href="/legal/privacy" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)] hover:underline">
            Privacy
          </Link>
          <Link href="/legal/dpa" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)] hover:underline">
            DPA
          </Link>
          <a href="/api/export/csv" className="hover:text-[var(--text-primary)] hover:underline">
            Export CSV
          </a>
        </div>
      </div>
    </footer>
  );
}