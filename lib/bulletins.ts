import crypto from "crypto";
import * as cheerio from "cheerio";
import { createAdminClient } from "@/lib/supabase/admin";

export type BulletinLanguageFilter = "all" | "english" | "dhivehi";

export type ParsedBulletin = {
  externalId: string;
  title: string;
  url: string;
  publishedLabel: string | null;
  language: "english" | "dhivehi" | "unknown";
};

export type SourceSweepResult = {
  slug: string;
  status: "ok" | "error";
  itemsParsed: number;
  newItems: number;
  seededBaseline: boolean;
  error?: string;
};

export type SweepSummary = {
  sourcesChecked: number;
  newBulletins: number;
  alertsSent: number;
  alertsSkipped: number;
  alertsFailed: number;
  sourceResults: SourceSweepResult[];
};

function cleanText(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

function detectLanguage(text: string): "english" | "dhivehi" | "unknown" {
  if (/[\u0780-\u07BF]/.test(text) || /\bdhivehi\b/i.test(text)) {
    return "dhivehi";
  }
  if (/\benglish\b/i.test(text) || /[A-Za-z]{4,}/.test(text)) {
    return "english";
  }
  return "unknown";
}

function hashId(seed: string): string {
  return crypto.createHash("sha256").update(seed).digest("hex").slice(0, 32);
}

function resolveUrl(href: string, baseUrl: string): string {
  try {
    return new URL(href, baseUrl).toString();
  } catch {
    return baseUrl;
  }
}

function parseMiraCirculars(html: string, baseUrl: string): ParsedBulletin[] {
  const $ = cheerio.load(html);
  const items: ParsedBulletin[] = [];
  const seen = new Set<string>();

  $("a[href]").each((_, el) => {
    const href = ($(el).attr("href") ?? "").trim();
    if (!href) return;
    const isDocLink =
      /\/Files\/GetFile\//i.test(href) ||
      /\/Pages\/View\//i.test(href) ||
      /\.pdf(\?|$)/i.test(href);
    if (!isDocLink) return;

    const absUrl = resolveUrl(href, baseUrl);
    if (absUrl === baseUrl || seen.has(absUrl)) return;

    const container = $(el).closest("li, tr, article, .card, .row, div");
    const containerText = cleanText(container.text());
    const linkText = cleanText($(el).text());

    const dateMatch = containerText.match(/Published\s+on:\s*([0-9]{1,2}\s+[A-Za-z]{3,9}\s+[0-9]{4})/i);
    const publishedLabel = dateMatch ? dateMatch[1] : null;

    let title = linkText;
    if (!title || /^(view|download|english|dhivehi|pdf)$/i.test(title) || title.length < 10) {
      const baseTitle = cleanText(
        containerText
          .replace(/CIRCULARS/gi, "")
          .replace(/Published\s+on:\s*[0-9]{1,2}\s+[A-Za-z]{3,9}\s+[0-9]{4}/gi, "")
          .replace(/\b(View|Download)\b/gi, "")
      );
      title =
        /^(english|dhivehi)$/i.test(linkText) &&
        !baseTitle.toLowerCase().includes(linkText.toLowerCase())
          ? `${baseTitle} (${linkText})`
          : baseTitle;
    }

    if (!title || title.length < 8 || title.length > 260) return;
    if (!/\/Files\/GetFile\//i.test(absUrl) && !publishedLabel) return;

    seen.add(absUrl);
    items.push({
      externalId: hashId(`mira_circulars:${absUrl}`),
      title,
      url: absUrl,
      publishedLabel,
      language: detectLanguage(`${title} ${linkText}`),
    });
  });

  return items.slice(0, 30);
}

function parseMiraTaxBills(html: string, baseUrl: string): ParsedBulletin[] {
  const $ = cheerio.load(html);
  const items: ParsedBulletin[] = [];
  const seen = new Set<string>();

  $("table tbody tr, table tr").each((_, row) => {
    const cells = $(row)
      .find("td")
      .map((__, td) => cleanText($(td).text()))
      .get()
      .filter(Boolean);

    if (cells.length < 2) return;
    const rowText = cells.join(" | ");
    if (!/bill|act|amendment|tax/i.test(rowText)) return;

    const nameCell =
      cells.find((c) => /bill|act|amendment/i.test(c)) ??
      cells.reduce((a, b) => (b.length > a.length ? b : a), "");

    const statusCell = cells[cells.length - 1] ?? "";
    const dateCell = cells.find((c) => /\b20[2-3][0-9]\b/.test(c) && /[A-Za-z]{3,}/.test(c)) ?? null;

    const firstLink = $(row).find("a[href]").first().attr("href");
    const absUrl = firstLink ? resolveUrl(firstLink, baseUrl) : baseUrl;

    const title =
      statusCell && statusCell !== nameCell
        ? `${nameCell} (${statusCell})`
        : nameCell;

    const externalId = hashId(`mira_tax_bills:${title}`);
    if (seen.has(externalId)) return;
    seen.add(externalId);

    items.push({
      externalId,
      title: title.slice(0, 260),
      url: absUrl,
      publishedLabel: dateCell,
      language: detectLanguage(title),
    });
  });

  return items.slice(0, 30);
}

function parseGazetteRegulations(html: string, baseUrl: string): ParsedBulletin[] {
  const $ = cheerio.load(html);
  const items: ParsedBulletin[] = [];
  const seen = new Set<string>();

  $("a[href*='/gazette/']").each((_, el) => {
    const href = ($(el).attr("href") ?? "").trim();
    const idMatch = href.match(/\/gazette\/(\d+)/);
    if (!idMatch) return;

    const gazetteId = idMatch[1];
    if (seen.has(gazetteId)) return;

    const linkText = cleanText($(el).text());
    const containerText = cleanText($(el).closest("li, tr, article, .bordered, .items, div").text());
    const title = linkText.length >= 4 ? linkText : containerText.slice(0, 220);
    if (!title || title.length < 4) return;

    const dateMatch = containerText.match(/(\d{1,2}\s+[^\s]+\s+20[2-3]\d|\d{4}-\d{2}-\d{2})/);
    const publishedLabel = dateMatch ? dateMatch[1] : null;

    seen.add(gazetteId);
    items.push({
      externalId: `gazette-${gazetteId}`,
      title: title.slice(0, 260),
      url: resolveUrl(`/gazette/${gazetteId}`, "https://www.gazette.gov.mv"),
      publishedLabel,
      language: detectLanguage(title),
    });
  });

  return items.slice(0, 30);
}

async function fetchAndParseSource(slug: string, sourceUrl: string): Promise<ParsedBulletin[]> {
  const res = await fetch(sourceUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from official portal`);
  }

  const html = await res.text();
  if (slug === "mira_circulars") return parseMiraCirculars(html, sourceUrl);
  if (slug === "mira_tax_bills") return parseMiraTaxBills(html, sourceUrl);
  if (slug === "gazette_regulations") return parseGazetteRegulations(html, sourceUrl);
  return [];
}

async function dispatchNewBulletinAlerts(
  source: { id: string; name: string; authority: string },
  insertedBulletins: {
    id: string;
    title: string;
    url: string;
    published_label: string | null;
    language: string;
  }[]
): Promise<{ sent: number; skipped: number; failed: number }> {
  if (insertedBulletins.length === 0) return { sent: 0, skipped: 0, failed: 0 };

  const admin = createAdminClient();
  const { data: subs } = await admin
    .from("workspace_bulletin_subscriptions")
    .select("workspace_id, notify_telegram, notify_email, language_filter")
    .eq("source_id", source.id)
    .eq("enabled", true);

  const activeSubs = (subs ?? []) as {
    workspace_id: string;
    notify_telegram: boolean;
    notify_email: boolean;
    language_filter: BulletinLanguageFilter;
  }[];

  if (activeSubs.length === 0) return { sent: 0, skipped: 0, failed: 0 };

  const workspaceIds = activeSubs.map((s) => s.workspace_id);
  const { data: memberships } = await admin
    .from("memberships")
    .select("workspace_id, user_id")
    .in("workspace_id", workspaceIds);

  const memberList = (memberships ?? []) as { workspace_id: string; user_id: string }[];
  const uniqueUserIds = Array.from(new Set(memberList.map((m) => m.user_id)));
  if (uniqueUserIds.length === 0) return { sent: 0, skipped: 0, failed: 0 };

  const [settingsRes, profilesRes] = await Promise.all([
    admin
      .from("user_notification_settings")
      .select("user_id, email_enabled, telegram_enabled, telegram_chat_id")
      .in("user_id", uniqueUserIds),
    admin.from("profiles").select("id, email").in("id", uniqueUserIds),
  ]);

  const settingsMap = new Map(
    ((settingsRes.data ?? []) as {
      user_id: string;
      email_enabled: boolean;
      telegram_enabled: boolean;
      telegram_chat_id: string | null;
    }[]).map((s) => [s.user_id, s])
  );

  const emailMap = new Map(
    ((profilesRes.data ?? []) as { id: string; email: string | null }[]).map((p) => [p.id, p.email])
  );

  const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "Atoll Admin <onboarding@resend.dev>";

  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const sub of activeSubs) {
    // Filter by workspace language preference before capping at 5 alerts per run
    const matchingBatch = insertedBulletins
      .filter((item) => {
        if (sub.language_filter === "english") return item.language === "english";
        if (sub.language_filter === "dhivehi") return item.language === "dhivehi";
        return true;
      })
      .slice(0, 5);

    if (matchingBatch.length === 0) continue;

    const wsMembers = memberList.filter((m) => m.workspace_id === sub.workspace_id);

    for (const member of wsMembers) {
      const userSettings = settingsMap.get(member.user_id);
      if (!userSettings) continue;

      for (const item of matchingBatch) {
        const messageText =
          `Atoll Admin: Official Bulletin Update\n` +
          `Source: ${source.name} (${source.authority})\n` +
          `Title: ${item.title}\n` +
          (item.published_label ? `Published: ${item.published_label}\n` : "") +
          `Official Link: ${item.url}\n\n` +
          `Informational watchlist alert only. Verify directly with the issuing authority.`;

        if (
          sub.notify_telegram &&
          userSettings.telegram_enabled &&
          userSettings.telegram_chat_id &&
          telegramToken
        ) {
          const { error: reserveErr } = await admin
            .from("bulletin_notification_logs")
            .insert({
              bulletin_id: item.id,
              workspace_id: sub.workspace_id,
              user_id: member.user_id,
              channel: "telegram",
              status: "pending",
            });

          if (reserveErr) {
            skipped++;
          } else {
            try {
              const tgRes = await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  chat_id: userSettings.telegram_chat_id,
                  text: messageText,
                  disable_web_page_preview: false,
                }),
                signal: AbortSignal.timeout(10000),
              });
              const tgJson = await tgRes.json();
              if (tgRes.ok && tgJson?.ok) {
                sent++;
                await admin
                  .from("bulletin_notification_logs")
                  .update({ status: "sent", error_message: null })
                  .eq("bulletin_id", item.id)
                  .eq("user_id", member.user_id)
                  .eq("channel", "telegram");
              } else {
                failed++;
                await admin
                  .from("bulletin_notification_logs")
                  .update({
                    status: "failed",
                    error_message: String(tgJson?.description ?? tgRes.status),
                  })
                  .eq("bulletin_id", item.id)
                  .eq("user_id", member.user_id)
                  .eq("channel", "telegram");
              }
            } catch (err) {
              failed++;
              await admin
                .from("bulletin_notification_logs")
                .update({
                  status: "failed",
                  error_message: err instanceof Error ? err.message : "Telegram send error",
                })
                .eq("bulletin_id", item.id)
                .eq("user_id", member.user_id)
                .eq("channel", "telegram");
            }
          }
        }

        const recipientEmail = emailMap.get(member.user_id);
        if (sub.notify_email && userSettings.email_enabled && recipientEmail && resendKey) {
          const { error: reserveErr } = await admin
            .from("bulletin_notification_logs")
            .insert({
              bulletin_id: item.id,
              workspace_id: sub.workspace_id,
              user_id: member.user_id,
              channel: "email",
              status: "pending",
            });

          if (reserveErr) {
            skipped++;
          } else {
            try {
              const mailRes = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${resendKey}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  from: fromEmail,
                  to: [recipientEmail],
                  subject: `[Official Bulletin] ${source.name}: ${item.title.slice(0, 80)}`,
                  text: messageText,
                }),
                signal: AbortSignal.timeout(10000),
              });
              const mailJson = await mailRes.json();
              if (mailRes.ok) {
                sent++;
                await admin
                  .from("bulletin_notification_logs")
                  .update({ status: "sent", error_message: null })
                  .eq("bulletin_id", item.id)
                  .eq("user_id", member.user_id)
                  .eq("channel", "email");
              } else {
                failed++;
                await admin
                  .from("bulletin_notification_logs")
                  .update({
                    status: "failed",
                    error_message: String(mailJson?.message ?? mailRes.status),
                  })
                  .eq("bulletin_id", item.id)
                  .eq("user_id", member.user_id)
                  .eq("channel", "email");
              }
            } catch (err) {
              failed++;
              await admin
                .from("bulletin_notification_logs")
                .update({
                  status: "failed",
                  error_message: err instanceof Error ? err.message : "Email send error",
                })
                .eq("bulletin_id", item.id)
                .eq("user_id", member.user_id)
                .eq("channel", "email");
            }
          }
        }
      }
    }
  }

  return { sent, skipped, failed };
}

export async function runBulletinSweep(options?: {
  notify?: boolean;
}): Promise<SweepSummary> {
  const notify = options?.notify ?? true;
  const admin = createAdminClient();

  const { data: sources } = await admin
    .from("bulletin_sources")
    .select("id, slug, name, authority, source_url")
    .eq("enabled", true)
    .order("slug", { ascending: true });

  const activeSources = (sources ?? []) as {
    id: string;
    slug: string;
    name: string;
    authority: string;
    source_url: string;
  }[];

  const summary: SweepSummary = {
    sourcesChecked: activeSources.length,
    newBulletins: 0,
    alertsSent: 0,
    alertsSkipped: 0,
    alertsFailed: 0,
    sourceResults: [],
  };

  for (const source of activeSources) {
    try {
      const parsed = await fetchAndParseSource(source.slug, source.source_url);
      if (parsed.length === 0) {
        throw new Error("Portal loaded but returned 0 recognizable bulletin entries");
      }

      const { data: existingRows } = await admin
        .from("official_bulletins")
        .select("external_id")
        .eq("source_id", source.id);

      const existingSet = new Set(
        ((existingRows ?? []) as { external_id: string }[]).map((r) => r.external_id)
      );
      const isFirstSeed = existingSet.size === 0;
      const freshItems = parsed.filter((p) => !existingSet.has(p.externalId));

      let inserted: {
        id: string;
        title: string;
        url: string;
        published_label: string | null;
        language: string;
      }[] = [];

      if (freshItems.length > 0) {
        const { data: insertedData, error: insertErr } = await admin
          .from("official_bulletins")
          .insert(
            freshItems.map((item) => ({
              source_id: source.id,
              external_id: item.externalId,
              title: item.title,
              url: item.url,
              published_label: item.publishedLabel,
              language: item.language,
              is_baseline: isFirstSeed,
            }))
          )
          .select("id, title, url, published_label, language");

        if (insertErr) throw new Error(insertErr.message);
        inserted = (insertedData ?? []) as typeof inserted;
      }

      await admin
        .from("bulletin_sources")
        .update({
          last_checked_at: new Date().toISOString(),
          last_status: "ok",
          last_error: null,
          items_found_last_run: parsed.length,
        })
        .eq("id", source.id);

      if (notify && !isFirstSeed && inserted.length > 0) {
        const dispatch = await dispatchNewBulletinAlerts(source, inserted);
        summary.alertsSent += dispatch.sent;
        summary.alertsSkipped += dispatch.skipped;
        summary.alertsFailed += dispatch.failed;
      }

      summary.newBulletins += inserted.length;
      summary.sourceResults.push({
        slug: source.slug,
        status: "ok",
        itemsParsed: parsed.length,
        newItems: inserted.length,
        seededBaseline: isFirstSeed,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown fetch error";
      await admin
        .from("bulletin_sources")
        .update({
          last_checked_at: new Date().toISOString(),
          last_status: "error",
          last_error: message.slice(0, 300),
        })
        .eq("id", source.id);

      summary.sourceResults.push({
        slug: source.slug,
        status: "error",
        itemsParsed: 0,
        newItems: 0,
        seededBaseline: false,
        error: message,
      });
    }
  }

  return summary;
}