import { fetchWithRetry } from "@/lib/fetch-with-retry";

import type { RawNewsArticle, SourceFetchStats } from "./types";
import { FEED_SOURCE_LABELS } from "./types";

const GDELT_DOC_URL = "https://api.gdeltproject.org/api/v2/doc/doc";

const FALLBACK_TIMEOUT_MS = Number.parseInt(
  process.env.NEWS_FALLBACK_TIMEOUT_MS ?? "5000",
  10,
);
const FALLBACK_RETRIES = Number.parseInt(
  process.env.NEWS_FALLBACK_RETRIES ?? "0",
  10,
);

function parseGdeltDate(value: string | undefined): string {
  if (!value) return "";
  const formats = [
    /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z$/,
  ];

  const compact = value.match(formats[0]);
  if (compact) {
    const iso = `${compact[1]}-${compact[2]}-${compact[3]}T${compact[4]}:${compact[5]}:${compact[6]}Z`;
    const parsed = Date.parse(iso);
    return Number.isNaN(parsed) ? value : new Date(parsed).toISOString();
  }

  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? value : new Date(parsed).toISOString();
}

function normalizeGdeltArticle(raw: Record<string, unknown>): RawNewsArticle | null {
  const title = String(raw.title ?? "").trim();
  const link = String(raw.url ?? raw.documenturl ?? "").trim();
  if (!title || !link) return null;

  const source = String(
    raw.domain ?? raw.sourcecountry ?? raw.sourceCollectionIdentifier ?? "Unknown",
  ).trim();

  const imageRaw = raw.socialimage;
  const image =
    typeof imageRaw === "string" && imageRaw.trim() ? imageRaw.trim() : null;

  const summaryRaw = raw.snippet;
  const summary =
    typeof summaryRaw === "string" && summaryRaw.trim() ? summaryRaw.trim() : null;

  return {
    title: title.slice(0, 512),
    link,
    source: source.slice(0, 255),
    publishedAt: parseGdeltDate(
      String(raw.seendate ?? raw.date ?? raw.published ?? ""),
    ),
    image,
    summary,
    feedSource: "gdelt",
  };
}

export async function fetchGdeltArticles(
  query: string,
): Promise<{ articles: RawNewsArticle[]; stats: SourceFetchStats }> {
  const id = "gdelt" as const;
  const url = new URL(GDELT_DOC_URL);
  url.searchParams.set("query", query.trim());
  url.searchParams.set("mode", "ArtList");
  url.searchParams.set("format", "json");
  url.searchParams.set("timespan", "7d");
  url.searchParams.set("maxrecords", "50");
  url.searchParams.set("sort", "datedesc");

  const result = await fetchWithRetry(url.toString(), {
    source: id,
    timeoutMs: FALLBACK_TIMEOUT_MS,
    retries: FALLBACK_RETRIES,
    init: {
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  });

  if (!result.response?.ok) {
    return {
      articles: [],
      stats: {
        id,
        label: FEED_SOURCE_LABELS[id],
        durationMs: result.durationMs,
        attempts: result.attempts,
        articleCount: 0,
        success: false,
        error: result.error ?? `HTTP ${result.response?.status ?? "unknown"}`,
      },
    };
  }

  try {
    const data = (await result.response.json()) as {
      articles?: unknown[];
      artList?: unknown[];
    };
    const rows = data.articles ?? data.artList ?? [];
    const articles = (Array.isArray(rows) ? rows : [])
      .filter((row): row is Record<string, unknown> => !!row && typeof row === "object")
      .map(normalizeGdeltArticle)
      .filter((article): article is RawNewsArticle => article !== null);

    return {
      articles,
      stats: {
        id,
        label: FEED_SOURCE_LABELS[id],
        durationMs: result.durationMs,
        attempts: result.attempts,
        articleCount: articles.length,
        success: articles.length > 0,
        error: articles.length === 0 ? "GDELT returned no articles" : null,
      },
    };
  } catch (error) {
    return {
      articles: [],
      stats: {
        id,
        label: FEED_SOURCE_LABELS[id],
        durationMs: result.durationMs,
        attempts: result.attempts,
        articleCount: 0,
        success: false,
        error: error instanceof Error ? error.message : "failed to parse GDELT JSON",
      },
    };
  }
}
