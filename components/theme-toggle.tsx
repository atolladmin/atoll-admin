"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !resolvedTheme) return;
    document.documentElement.setAttribute("data-theme", resolvedTheme);
  }, [mounted, resolvedTheme]);

  if (!mounted) {
    return (
      <div className="h-8 w-[84px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => {
        const next = isDark ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        setTheme(next);
      }}
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-secondary)]"
      aria-label={isDark ? "Switch to Nordic Mist light mode" : "Switch to Abyssal Slate dark mode"}
    >
      {isDark ? "Light Mode" : "Dark Mode"}
    </button>
  );
}