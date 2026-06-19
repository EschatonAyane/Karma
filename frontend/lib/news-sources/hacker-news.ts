import { fetchWithRetry } from "@/lib/fetch-with-retry";

import type { RawNewsArticle, SourceFetchStats } from "./types";
import { FEED_SOURCE_LABELS } from "./types";

const HN_SEARCH = "https://hn.algolia.com/api/v1/search";
const HN_TIMEOUT_MS = 5_000;
const HN_RETRIES = 0;

function toIsoDate(unixSeconds: number | undefined): string {
  if (!unixSeconds) return "";
  try {
    return new Date(unixSeconds * 1000).toISOString();
  } catch {
    return "";
  }
}

export async function fetchHackerNewsArticles(
  query: string,
): Promise<{ articles: RawNewsArticle[]; stats: SourceFetchStats }> {
  const id = "hacker-news" as const;
  const url = new URL(HN_SEARCH);
  url.searchParams.set("query", query.trim());
  url.searchParams.set("tags", "story");
  url.searchParams.set("hitsPerPage", "25");

  const result = await fetchWithRetry(url.toString(), {
    source: id,
    timeoutMs: HN_TIMEOUT_MS,
    retries: HN_RETRIES,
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
      hits?: Array<Record<string, unknown>>;
    };

    const articles = (data.hits ?? [])
      .map((hit): RawNewsArticle | null => {
        const title = String(hit.title ?? hit.story_title ?? "").trim();
        const objectId = String(hit.objectID ?? hit.story_id ?? "");
        const externalUrl = String(hit.url ?? "").trim();
        const link =
          externalUrl ||
          (objectId ? `https://news.ycombinator.com/item?id=${objectId}` : "");
        if (!title || !link) return null;

        return {
          title: title.slice(0, 512),
          link,
          source: "Hacker News",
          publishedAt: toIsoDate(Number(hit.created_at_i ?? hit.created_at)),
          image: null,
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
        error: articles.length === 0 ? "Hacker News returned no articles" : null,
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
        error: error instanceof Error ? error.message : "failed to parse HN JSON",
      },
    };
  }
}
