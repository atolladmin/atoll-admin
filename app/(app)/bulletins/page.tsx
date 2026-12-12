import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspace";
import type { BulletinLanguageFilter } from "@/lib/bulletins";
import {
  BulletinsWatchlist,
  type BulletinSourceItem,
  type OfficialBulletinItem,
} from "@/components/bulletins-watchlist";

async function BulletinsLoader() {
  const ctx = await getActiveWorkspaceContext();
  if (!ctx?.workspace) return null;

  const admin = createAdminClient();
  const [sourcesRes, subsRes, bulletinsRes] = await Promise.all([
    admin
      .from("bulletin_sources")
      .select(
        "id, slug, name, authority, category, source_url, last_checked_at, last_status, last_error, items_found_last_run"
      )
      .eq("enabled", true)
      .order("slug", { ascending: true }),
    admin
      .from("workspace_bulletin_subscriptions")
      .select("source_id, enabled, notify_telegram, notify_email, language_filter")
      .eq("workspace_id", ctx.workspace.id),
    admin
      .from("official_bulletins")
      .select("id, source_id, title, url, published_label, language, is_baseline, first_seen_at")
      .order("first_seen_at", { ascending: false })
      .limit(80),
  ]);

  const subMap = new Map(
    ((subsRes.data ?? []) as {
      source_id: string;
      enabled: boolean;
      notify_telegram: boolean;
      notify_email: boolean;
      language_filter: BulletinLanguageFilter | null;
    }[]).map((s) => [s.source_id, s])
  );

  const sources: BulletinSourceItem[] = (
    (sourcesRes.data ?? []) as {
      id: string;
      slug: string;
      name: string;
      authority: string;
      category: string;
      source_url: string;
      last_checked_at: string | null;
      last_status: string;
      last_error: string | null;
      items_found_last_run: number;
    }[]
  ).map((s) => {
    const sub = subMap.get(s.id);
    return {
      id: s.id,
      slug: s.slug,
      name: s.name,
      authority: s.authority,
      category: s.category,
      sourceUrl: s.source_url,
      lastCheckedAt: s.last_checked_at,
      lastStatus: s.last_status,
      lastError: s.last_error,
      itemsFoundLastRun: s.items_found_last_run,
      subscribed: sub?.enabled ?? false,
      notifyTelegram: sub?.notify_telegram ?? true,
      notifyEmail: sub?.notify_email ?? false,
      languageFilter: sub?.language_filter ?? "all",
    };
  });

  const sourceMap = new Map(sources.map((s) => [s.id, s]));
  const bulletins: OfficialBulletinItem[] = (
    (bulletinsRes.data ?? []) as {
      id: string;
      source_id: string;
      title: string;
      url: string;
      published_label: string | null;
      language: string;
      is_baseline: boolean;
      first_seen_at: string;
    }[]
  ).map((b) => {
    const src = sourceMap.get(b.source_id);
    return {
      id: b.id,
      sourceId: b.source_id,
      sourceName: src?.name ?? "Official Source",
      authority: src?.authority ?? "",
      title: b.title,
      url: b.url,
      publishedLabel: b.published_label,
      language: b.language,
      isBaseline: b.is_baseline,
      firstSeenAt: b.first_seen_at,
    };
  });

  return (
    <BulletinsWatchlist
      sources={sources}
      bulletins={bulletins}
      canManage={ctx.role === "owner" || ctx.role === "admin"}
    />
  );
}

export default function BulletinsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[var(--text-secondary)]">Loading official bulletins...</p>}>
      <BulletinsLoader />
    </Suspense>
  );
}