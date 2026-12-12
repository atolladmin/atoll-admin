export function BrandLogo({
  showWordmark = true,
  compact = false,
}: {
  showWordmark?: boolean;
  compact?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src="/logo.png"
        alt="Atoll Admin logo"
        className={
          compact
            ? "h-7 w-auto max-w-[120px] shrink-0 rounded-md object-contain"
            : "h-8 w-auto max-w-[150px] shrink-0 rounded-lg object-contain"
        }
      />
      {showWordmark && (
        <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
          Atoll Admin
        </span>
      )}
    </span>
  );
}