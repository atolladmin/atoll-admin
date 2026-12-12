function detectProvider(url: URL): string {
  const host = url.hostname.toLowerCase();
  if (host.includes("drive.google.com") || host.includes("docs.google.com")) return "Open in Google Drive";
  if (host.includes("sharepoint.com") || host.includes("onedrive.live.com") || host.includes("1drv.ms")) {
    return "Open in SharePoint / OneDrive";
  }
  if (host.includes("dropbox.com")) return "Open in Dropbox";
  if (host.includes("notion.so") || host.includes("notion.site")) return "Open in Notion";
  return "Open Document Link";
}

export function SmartEvidenceLink({ location }: { location: string | null | undefined }) {
  const raw = (location ?? "").trim();
  if (!raw) {
    return <span className="text-[var(--text-secondary)]">Not recorded</span>;
  }

  let parsedUrl: URL | null = null;
  if (/^https?:\/\//i.test(raw)) {
    try {
      const candidate = new URL(raw);
      if (candidate.protocol === "http:" || candidate.protocol === "https:") {
        parsedUrl = candidate;
      }
    } catch {
      parsedUrl = null;
    }
  }

  if (parsedUrl) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={parsedUrl.toString()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent-primary)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-primary)] transition hover:opacity-85"
        >
          {detectProvider(parsedUrl)} &rarr;
        </a>
        <span className="break-all text-xs text-[var(--text-secondary)]">{parsedUrl.hostname}</span>
      </div>
    );
  }

  return <span className="break-words text-[var(--text-primary)]">{raw}</span>;
}