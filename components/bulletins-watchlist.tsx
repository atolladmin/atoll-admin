"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  runManualBulletinCheck,
  saveBulletinSubscription,
} from "@/app/(app)/bulletins/actions";
import type { BulletinLanguageFilter } from "@/lib/bulletins";

export type BulletinSourceItem = {
  id: string;
  slug: string;
  name: string;
  authority: string;
  category: string;
  sourceUrl: string;
  lastCheckedAt: string | null;
  lastStatus: string;
  lastError: string | null;
  itemsFoundLastRun: number;
  subscribed: boolean;
  notifyTelegram: boolean;
  notifyEmail: boolean;
  languageFilter: BulletinLanguageFilter;
};

export type OfficialBulletinItem = {
  id: string;
  sourceId: string;
  sourceName: string;
  authority: string;
  title: string;
  url: string;
  publishedLabel: string | null;
  language: string;
  isBaseline: boolean;
  firstSeenAt: string;
};

const DIRECT_PORTALS = [
  {
    name: "MIRA Circulars",
    authority: "Maldives Inland Revenue Authority",
    category: "Tax & Filing",
    languages: "English & Dhivehi",
    url: "https://www.mira.gov.mv/Pages/View/Circulars",
  },
  {
    name: "MIRA Tax Bills Tracker",
    authority: "Maldives Inland Revenue Authority",
    category: "Tax Legislation",
    languages: "English",
    url: "https://www.mira.gov.mv/Pages/View/taxbills",
  },
  {
    name: "MIRA News & Amendments",
    authority: "Maldives Inland Revenue Authority",
    category: "Tax Updates",
    languages: "English",
    url: "https://www.mira.gov.mv/News",
  },
  {
    name: "Ministry of Tourism Circulars",
    authority: "Ministry of Tourism",
    category: "Hospitality & Marine",
    languages: "English",
    url: "https://www.tourism.gov.mv/en/circulars",
  },
];

function formatUtc(iso: string | null): string {
  if (!iso) return "Never checked yet";
  return `${new Date(iso).toISOString().replace("T", " ").slice(0, 16)} UTC`;
}

export function BulletinsWatchlist({
  sources,
  bulletins,
  canManage,
}: {
  sources: BulletinSourceItem[];
  bulletins: OfficialBulletinItem[];
  canManage: boolean;
}) {
  const [sourceFilter, setSourceFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const filteredBulletins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bulletins.filter((b) => {
      if (sourceFilter !== "all" && b.sourceId !== sourceFilter) return false;
      if (q && !b.title.toLowerCase().includes(q) && !b.sourceName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [bulletins, sourceFilter, search]);

  function handleToggle(
    src: BulletinSourceItem,
    patch: Partial<{
      enabled: boolean;
      notifyTelegram: boolean;
      notifyEmail: boolean;
    }>
  ) {
    setFeedback(null);
    startTransition(async () => {
      const res = await saveBulletinSubscription({
        sourceId: src.id,
        enabled: patch.enabled ?? src.subscribed,
        notifyTelegram: patch.notifyTelegram ?? src.notifyTelegram,
        notifyEmail: patch.notifyEmail ?? src.notifyEmail,
        languageFilter: "all",
      });
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
      } else {
        setFeedback({ type: "ok", text: `Updated watchlist settings for ${src.name}.` });
      }
    });
  }

  function handleManualCheck() {
    setFeedback(null);
    startTransition(async () => {
      const res = await runManualBulletinCheck();
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
      } else if (res.message) {
        setFeedback({ type: "ok", text: res.message });
      }
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Official Bulletins Watchlist
            </h1>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-secondary)]">
              Beta
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Automated daily checks of Maldives Government Gazette streams plus direct browser
            shortcuts to English agency portals.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            disabled={pending}
            onClick={handleManualCheck}
            className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:opacity-60"
          >
            {pending ? "Checking Gazette..." : "Check Automated Streams Now"}
          </button>
        )}
      </div>

      {/* Mandatory Risk-Reduction Disclaimer Banner */}
      <div className="rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] p-4 text-xs leading-relaxed text-[var(--warn-text)]">
        <p className="font-bold">Informational Watchlist Only (Beta)</p>
        <p className="mt-1">
          Automated checks cover selected public Maldives Government Gazette listings in their
          original statutory language (primarily Dhivehi). Portal downtime or format changes may
          delay or omit entries. Atoll Admin does not translate, interpret, or guarantee
          comprehensive regulatory monitoring. Always verify deadlines and circulars directly
          with the issuing authority.
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border p-3 text-xs ${
            feedback.type === "error"
              ? "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
              : "border-[var(--ok-border)] bg-[var(--ok-bg)] text-[var(--ok-text)]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Section 1: Automated Gazette Streams */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Automated Daily Streams (Maldives Government Gazette)
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Checked daily at 09:15 MVT. Alerts respect each team member&apos;s personal Telegram
            and Email switches in{" "}
            <Link href="/settings" className="font-semibold text-[var(--accent-primary)] underline">
              Notification Settings
            </Link>
            .
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {sources.map((src) => {
            const statusBadge =
              src.lastStatus === "ok"
                ? "border-[var(--ok-border)] bg-[var(--ok-bg)] text-[var(--ok-text)]"
                : src.lastStatus === "error"
                ? "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]";

            return (
              <div
                key={src.id}
                className="flex flex-col justify-between space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
                style={{ boxShadow: "var(--card-shadow)" }}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                        {src.category}
                      </p>
                      <h3 className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                        {src.name}
                      </h3>
                    </div>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${statusBadge}`}
                    >
                      {src.lastStatus === "never_checked" ? "Pending" : src.lastStatus}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)]">{src.authority}</p>

                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-[11px] text-[var(--text-secondary)]">
                    <p>
                      <strong>Last checked:</strong> {formatUtc(src.lastCheckedAt)}
                    </p>
                    {src.lastStatus === "ok" && (
                      <p className="mt-0.5">Items tracked on last run: {src.itemsFoundLastRun}</p>
                    )}
                    {src.lastStatus === "error" && src.lastError && (
                      <p className="mt-0.5 text-[var(--danger-text)]">Note: {src.lastError}</p>
                    )}
                  </div>

                  <a
                    href={src.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    Open Gazette Stream &rarr;
                  </a>
                </div>

                <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                  <label className="flex cursor-pointer items-center justify-between gap-2 font-medium text-[var(--text-primary)]">
                    <span>Receive new bulletin alerts</span>
                    <input
                      type="checkbox"
                      checked={src.subscribed}
                      disabled={!canManage || pending}
                      onChange={(e) => handleToggle(src, { enabled: e.target.checked })}
                      className="h-4 w-4 rounded border"
                    />
                  </label>

                  {src.subscribed && (
                    <div className="flex flex-wrap gap-4 pt-1 text-[11px] text-[var(--text-secondary)]">
                      <label className="flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={src.notifyTelegram}
                          disabled={!canManage || pending}
                          onChange={(e) =>
                            handleToggle(src, { notifyTelegram: e.target.checked })
                          }
                          className="h-3.5 w-3.5 rounded border"
                        />
                        <span>Telegram</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={src.notifyEmail}
                          disabled={!canManage || pending}
                          onChange={(e) => handleToggle(src, { notifyEmail: e.target.checked })}
                          className="h-3.5 w-3.5 rounded border"
                        />
                        <span>Email</span>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Direct Official Portals (Manual Check) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Direct Official Portals (Manual Check)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              These portals restrict automated cloud checks and open directly in your browser.
              For scheduled prompts, add a recurring review obligation to your register.
            </p>
          </div>
          <Link
            href="/obligations"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
          >
            Open Obligations Register &rarr;
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DIRECT_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 transition hover:border-[var(--accent-primary)]"
              style={{ boxShadow: "var(--card-shadow)" }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
                    {portal.category}
                  </span>
                  <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                    {portal.languages}
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">
                  {portal.name}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {portal.authority}
                </p>
              </div>
              <span className="mt-3 inline-block text-xs font-semibold text-[var(--accent-primary)]">
                Open Portal &rarr;
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Section 3: Recent Automated Gazette Publications */}
      <section
        className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-3.5">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Recent Gazette Publications ({filteredBulletins.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by keyword..."
              className="rounded-lg border px-2.5 py-1.5 text-xs"
            />
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="rounded-lg border px-2.5 py-1.5 text-xs"
            >
              <option value="all">All Gazette Streams</option>
              {sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredBulletins.length === 0 ? (
          <p className="p-6 text-xs text-[var(--text-secondary)]">
            No publications match the current filter. Click{" "}
            <strong>Check Automated Streams Now</strong> above to seed the new Gazette streams.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {filteredBulletins.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
              >
                <div className="min-w-[240px] flex-1">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                  >
                    {item.title}
                  </a>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {item.sourceName}
                    {item.publishedLabel ? ` • Published: ${item.publishedLabel}` : ""}
                    {` • Detected: ${formatUtc(item.firstSeenAt)}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                    {item.language}
                  </span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-secondary)]"
                  >
                    View Source
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
