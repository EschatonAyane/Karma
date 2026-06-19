import { fetchWithRetry } from "@/lib/fetch-with-retry";

import type { RawNewsArticle, SourceFetchStats } from "./types";
import { FEED_SOURCE_LABELS } from "./types";

const REDDIT_SEARCH = "https://www.reddit.com/search.json";
const REDDIT_TIMEOUT_MS = 5_000;
const REDDIT_RETRIES = 0;

function toIsoDate(unixSeconds: number | undefined): string {
  if (!unixSeconds) return "";
  try {
    return new Date(unixSeconds * 1000).toISOString();
  } catch {
    return "";
  }
}

export async function fetchRedditArticles(
  query: string,
): Promise<{ articles: RawNewsArticle[]; stats: SourceFetchStats }> {
  const id = "reddit" as const;
  const url = new URL(REDDIT_SEARCH);
  url.searchParams.set("q", query.trim());
  url.searchParams.set("sort", "new");
  url.searchParams.set("limit", "25");

  const result = await fetchWithRetry(url.toString(), {
    source: id,
    timeoutMs: REDDIT_TIMEOUT_MS,
    retries: REDDIT_RETRIES,
    init: {
      headers: {
        Accept: "application/json",
        "User-Agent": "NewsPulse/1.0 (news aggregator)",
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
    const data = (await result.response.json()) as {
      data?: { children?: Array<{ data?: Record<string, unknown> }> };
    };

    const articles = (data.data?.children ?? [])
      .map((child) => child.data)
      .filter((row): row is Record<string, unknown> => !!row && typeof row === "object")
      .map((row): RawNewsArticle | null => {
        const title = String(row.title ?? "").trim();
        const permalink = String(row.permalink ?? "").trim();
        const link = permalink
          ? `https://www.reddit.com${permalink}`
          : String(row.url ?? "").trim();
        if (!title || !link || link.includes("reddit.com/r/")) return null;

        const subreddit = String(row.subreddit ?? "reddit");
        const thumbnail = String(row.thumbnail ?? "");
        const image =
          thumbnail.startsWith("http") && !thumbnail.includes("default")
            ? thumbnail
            : null;

        return {
          title: title.slice(0, 512),
          link,
          source: `r/${subreddit}`,
          publishedAt: toIsoDate(Number(row.created_utc)),
          image,
          summary: null,
          feedSource: id,
        };
      })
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
        error: articles.length === 0 ? "Reddit returned no articles" : null,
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
        error: error instanceof Error ? error.message : "failed to parse Reddit JSON",
      },
    };
  }
}
