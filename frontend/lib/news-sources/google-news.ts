import { fetchWithRetry } from "@/lib/fetch-with-retry";
import { serializeError } from "@/lib/serialize-error";

import { parseRssFeed } from "./rss-parser";
import type { RawNewsArticle, SourceFetchStats } from "./types";
import { FEED_SOURCE_LABELS } from "./types";

const GOOGLE_NEWS_RSS = "https://news.google.com/rss/search";

const RSS_TIMEOUT_MS = Number.parseInt(
  process.env.NEWS_RSS_TIMEOUT_MS ?? "8000",
  10,
);
const RSS_RETRIES = Number.parseInt(process.env.NEWS_RSS_RETRIES ?? "0", 10);

export async function fetchGoogleNewsArticles(
  query: string,
): Promise<{ articles: RawNewsArticle[]; stats: SourceFetchStats }> {
  const id = "google-news-rss" as const;
  const rssUrl = new URL(GOOGLE_NEWS_RSS);
  rssUrl.searchParams.set("q", query);
  rssUrl.searchParams.set("hl", "en-US");
  rssUrl.searchParams.set("gl", "US");
  rssUrl.searchParams.set("ceid", "US:en");
  const url = rssUrl.toString();

  const result = await fetchWithRetry(url, {
    source: id,
    timeoutMs: RSS_TIMEOUT_MS,
    retries: RSS_RETRIES,
    init: {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml, */*",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      cache: "no-store",
      next: { revalidate: 0 },
    },
  });

  if (!result.response?.ok) {
    console.warn("Google RSS Error", {
      query,
      url,
      attempts: result.attempts,
      durationMs: result.durationMs,
      responseStatus: result.response?.status ?? null,
      responseStatusText: result.response?.statusText ?? null,
      errorMessage: result.error,
      ...serializeError(new Error(result.error ?? "Google RSS fetch failed")),
    });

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

    if (articles.length === 0) {
      console.warn("Google RSS Parse Warning", {
        query,
        url,
        xmlLength: xml.length,
        xmlPreview: xml.slice(0, 500),
        message: "RSS returned no parseable articles",
      });
    }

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
    console.warn("Google RSS Body Error", {
      query,
      url,
      attempts: result.attempts,
      durationMs: result.durationMs,
      responseStatus: result.response.status,
      ...serializeError(error),
    });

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
