import { fetchWithRetry } from "@/lib/fetch-with-retry";

import { parseRssFeed } from "./rss-parser";
import type { RawNewsArticle, SourceFetchStats } from "./types";
import { FEED_SOURCE_LABELS } from "./types";

const BING_NEWS_RSS = "https://www.bing.com/news/search";

const FALLBACK_TIMEOUT_MS = Number.parseInt(
  process.env.NEWS_FALLBACK_TIMEOUT_MS ?? "5000",
  10,
);
const FALLBACK_RETRIES = Number.parseInt(
  process.env.NEWS_FALLBACK_RETRIES ?? "0",
  10,
);

export async function fetchBingNewsArticles(
  query: string,
): Promise<{ articles: RawNewsArticle[]; stats: SourceFetchStats }> {
  const id = "bing-news-rss" as const;
  const rssUrl = new URL(BING_NEWS_RSS);
  rssUrl.searchParams.set("q", query);
  rssUrl.searchParams.set("format", "RSS");

  const result = await fetchWithRetry(rssUrl.toString(), {
    source: id,
    timeoutMs: FALLBACK_TIMEOUT_MS,
    retries: FALLBACK_RETRIES,
    init: {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml, */*",
        "User-Agent": "Mozilla/5.0 (compatible; NewsPulse/1.0)",
      },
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
    const xml = await result.response.text();
    const articles = parseRssFeed(xml, id);
    return {
      articles,
      stats: {
        id,
        label: FEED_SOURCE_LABELS[id],
        durationMs: result.durationMs,
        attempts: result.attempts,
        articleCount: articles.length,
        success: articles.length > 0,
        error: articles.length === 0 ? "RSS returned no parseable articles" : null,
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
        error: error instanceof Error ? error.message : "failed to read RSS body",
      },
    };
  }
}
