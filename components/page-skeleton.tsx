export function PageSkeleton({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="space-y-5" aria-busy="true" aria-label={label}>
      <div className="space-y-2">
        <div className="h-7 w-48 animate-pulse rounded-lg bg-[var(--bg-elevated)]" />
        <div className="h-4 w-72 animate-pulse rounded bg-[var(--bg-elevated)]" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-24 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]" />
    </div>
  );
}