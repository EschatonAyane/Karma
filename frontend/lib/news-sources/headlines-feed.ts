import { fetchWithRetry } from "@/lib/fetch-with-retry";
import type { Headline } from "@/lib/headlines";
import { headlineToSearchKeyword } from "@/lib/headlines";

import { fetchGoogleNewsArticles } from "./google-news";
import { parseRssFeedDetailed } from "./rss-parser";
import type { NewsFeedSourceId, RawNewsArticle } from "./types";

export const HOMEPAGE_HEADLINE_COUNT = 5;

const HEADLINES_TIMEOUT_MS = 8_000;
const HEADLINES_RETRIES = 2;

const HEADLINE_FALLBACK_KEYWORDS = [
  "AI",
  "NVIDIA",
  "Apple",
  "OpenAI",
  "Tesla",
] as const;

export type HeadlineFetchSource =
  | "rss"
  | "keyword-fallback"
  | "cache"
  | "emergency";

export type HeadlineFetchResult = {
  headlines: Headline[];
  source: HeadlineFetchSource;
};

type HeadlineSourceConfig = {
  name: string;
  url: string;
  feedSource: NewsFeedSourceId;
  timeoutMs?: number;
};

const PRIMARY_HEADLINE_SOURCE: HeadlineSourceConfig = {
  name: "Google News Top",
  url: "https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en",
  feedSource: "google-news-rss",
  timeoutMs: HEADLINES_TIMEOUT_MS,
};

function sortHeadlinesByDate(items: Headline[]): Headline[] {
  return [...items].sort((a, b) => {
    const timeA = Date.parse(a.publishedAt || "");
    const timeB = Date.parse(b.publishedAt || "");
    const validA = Number.isFinite(timeA) ? timeA : 0;
    const validB = Number.isFinite(timeB) ? timeB : 0;
    return validB - validA;
  });
}

function toHeadline(
  article: {
    title: string;
    link: string;
    source: string;
    publishedAt: string;
  },
  index: number,
  sourceName: string,
  idPrefix = "headline",
): Headline | null {
  const title = article.title.trim();
  const searchKeyword = headlineToSearchKeyword(title);
  if (!title || !searchKeyword) return null;

  return {
    id: `${idPrefix}-${sourceName}-${article.link}-${index}`,
    title,
    source: article.source.trim() || sourceName,
    publishedAt: article.publishedAt || new Date().toISOString(),
    searchKeyword,
  };
}

function dedupeHeadlines(headlines: Headline[]): Headline[] {
  const seen = new Set<string>();
  const result: Headline[] = [];

  for (const headline of headlines) {
    const key = headline.title.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(headline);
  }

  return result;
}

function finalizeHeadlines(headlines: Headline[]): Headline[] {
  return sortHeadlinesByDate(dedupeHeadlines(headlines)).slice(
    0,
    HOMEPAGE_HEADLINE_COUNT,
  );
}

function buildEmergencyHeadlines(): Headline[] {
  const publishedAt = new Date().toISOString();

  return HEADLINE_FALLBACK_KEYWORDS.map((keyword) => ({
    id: `emergency-${keyword.toLowerCase()}`,
    title: `Explore the latest ${keyword} headlines`,
    source: "Karma",
    publishedAt,
    searchKeyword: keyword,
  }));
}

async function fetchHeadlinesFromRss(): Promise<Headline[]> {
  const source = PRIMARY_HEADLINE_SOURCE;
  const result = await fetchWithRetry(source.url, {
    source: `headlines-${source.feedSource}`,
    timeoutMs: source.timeoutMs ?? HEADLINES_TIMEOUT_MS,
    retries: HEADLINES_RETRIES,
    init: {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml, */*",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      cache: "no-store",
    },
  });

  if (!result.response?.ok) {
    console.warn("[headlines] RSS fetch failed", {
      source: source.name,
      error: result.error,
      status: result.response?.status ?? null,
      durationMs: result.durationMs,
      attempts: result.attempts,
    });
    console.log("rss fetched", 0);
    console.log("rss parsed", 0);
    console.log("after filter", 0);
    console.log("after dedupe", 0);
    return [];
  }

  try {
    const xml = await result.response.text();
    const { rawItems, parsedItems } = parseRssFeedDetailed(
      xml,
      source.feedSource,
    );

    console.log("rss fetched", rawItems);
    console.log("rss parsed", parsedItems.length);

    const afterFilter = parsedItems
      .map((article, index) => toHeadline(article, index, source.name, "rss"))
      .filter((headline): headline is Headline => headline !== null);

    console.log("after filter", afterFilter.length);

    const afterDedupe = dedupeHeadlines(afterFilter);
    console.log("after dedupe", afterDedupe.length);

    if (rawItems > 0 && parsedItems.length === 0) {
      console.warn("[headlines] RSS items present but none parsed", {
        source: source.name,
        xmlLength: xml.length,
      });
    }

    return afterDedupe;
  } catch (error) {
    console.warn("[headlines] RSS parse failed", {
      source: source.name,
      error: error instanceof Error ? error.message : String(error),
    });
    console.log("rss fetched", 0);
    console.log("rss parsed", 0);
    console.log("after filter", 0);
    console.log("after dedupe", 0);
    return [];
  }
}

async function fetchHeadlinesFromKeywords(): Promise<Headline[]> {
  const settled = await Promise.allSettled(
    HEADLINE_FALLBACK_KEYWORDS.map((keyword) =>
      fetchGoogleNewsArticles(keyword),
    ),
  );

  const articles: RawNewsArticle[] = [];

  for (const [index, entry] of settled.entries()) {
    const keyword = HEADLINE_FALLBACK_KEYWORDS[index];

    if (entry.status === "rejected") {
      console.warn("[headlines] keyword fetch rejected", {
        keyword,
        reason:
          entry.reason instanceof Error
            ? entry.reason.message
            : String(entry.reason),
      });
      continue;
    }

    if (!entry.value.stats.success) {
      console.warn("[headlines] keyword fetch failed", {
        keyword,
        error: entry.value.stats.error,
        durationMs: entry.value.stats.durationMs,
      });
      continue;
    }

    articles.push(...entry.value.articles.slice(0, 3));
  }

  const headlines = articles
    .map((article, index) =>
      toHeadline(article, index, "Keyword Fallback", "keyword"),
    )
    .filter((headline): headline is Headline => headline !== null);

  console.log("[headlines] keyword fallback", {
    keywords: HEADLINE_FALLBACK_KEYWORDS,
    articles: articles.length,
    headlines: headlines.length,
  });

  return dedupeHeadlines(headlines);
}

export async function fetchTopHeadlines(options?: {
  staleCache?: Headline[];
}): Promise<HeadlineFetchResult> {
  const totalStart = performance.now();
  let usedKeywordFallback = false;
  let usedCache = false;
  let usedEmergency = false;

  const rssHeadlines = await fetchHeadlinesFromRss();
  let combined = rssHeadlines;

  if (combined.length < HOMEPAGE_HEADLINE_COUNT) {
    const keywordHeadlines = await fetchHeadlinesFromKeywords();
    if (keywordHeadlines.length > 0) {
      usedKeywordFallback = true;
      combined = dedupeHeadlines([...combined, ...keywordHeadlines]);
    }
  }

  if (
    combined.length < HOMEPAGE_HEADLINE_COUNT &&
    options?.staleCache?.length
  ) {
    usedCache = true;
    combined = dedupeHeadlines([...combined, ...options.staleCache]);
  }

  let headlines = finalizeHeadlines(combined);

  if (headlines.length < HOMEPAGE_HEADLINE_COUNT) {
    usedEmergency = true;
    headlines = finalizeHeadlines([
      ...headlines,
      ...buildEmergencyHeadlines(),
    ]);
  }

  let source: HeadlineFetchSource = "rss";
  if (usedEmergency) {
    source = "emergency";
  } else if (usedCache && rssHeadlines.length < HOMEPAGE_HEADLINE_COUNT) {
    source = "cache";
  } else if (usedKeywordFallback) {
    source = "keyword-fallback";
  }

  console.log("[headlines] fetchTopHeadlines done", {
    durationMs: Math.round(performance.now() - totalStart),
    source,
    rssCount: rssHeadlines.length,
    returned: headlines.length,
  });

  return { headlines, source };
}
