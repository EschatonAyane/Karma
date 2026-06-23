import {
  getClientSearchCache,
  setClientSearchCache,
} from "./client-search-cache";
import { fetchWithRetry } from "./fetch-with-retry";
import {
  formatFriendlyError,
  isAbortError,
  isTimeoutError,
} from "./friendly-error";
import {
  deleteLocalHistoryItem,
  getLocalHistory,
  localTrends,
  saveLocalSearch,
} from "./local-history";
import type {
  Article,
  HistoryItem,
  SearchOptions,
  SearchResult,
  TrendPoint,
} from "./types";

export type {
  Article,
  HistoryItem,
  SearchOptions,
  SearchResult,
  TrendPoint,
} from "./types";

const CLIENT_SEARCH_TIMEOUT_MS = 45_000;
const CLIENT_SEARCH_RETRIES = 0;

type NewsApiArticle = {
  title?: string;
  link?: string;
  url?: string;
  source?: string;
  publishedAt?: string;
  published_at?: string;
  image?: string | null;
};

type NewsApiResponse = {
  query?: string;
  articles?: NewsApiArticle[];
  error?: string;
  cached?: boolean;
  warnings?: string[];
  partial?: boolean;
};

function mapNewsArticle(item: NewsApiArticle): Article | null {
  const title = item.title?.trim();
  const link = (item.link ?? item.url)?.trim();
  if (!title || !link) return null;

  const image =
    typeof item.image === "string" ? item.image.trim() || null : null;

  const publishedAt =
    item.publishedAt?.trim() || item.published_at?.trim() || null;

  return {
    title,
    source: item.source?.trim() || "Unknown",
    url: link,
    summary: null,
    published_at: publishedAt,
    image,
  };
}

export async function searchKeyword(
  keyword: string,
  options?: SearchOptions,
): Promise<SearchResult> {
  const kw = keyword.trim();
  if (!kw) {
    throw new Error("Keyword is required");
  }

  if (!options?.skipCache) {
    const cached = getClientSearchCache(kw);
    if (cached) {
      console.log("[search] client cache hit", {
        keyword: kw,
        count: cached.articles.length,
      });
      return { ...cached, fromCache: true };
    }
  }

  const q = encodeURIComponent(kw);

  try {
    const result = await fetchWithRetry(`/api/news?q=${q}`, {
      source: "client-news-api",
      timeoutMs: CLIENT_SEARCH_TIMEOUT_MS,
      retries: CLIENT_SEARCH_RETRIES,
      init: {
        cache: "no-store",
        signal: options?.signal,
      },
    });

    if (!result.response) {
      const cachedOnTimeout = isTimeoutError(new Error(result.error ?? ""))
        ? getClientSearchCache(kw)
        : null;
      if (cachedOnTimeout) {
        return { ...cachedOnTimeout, fromCache: true };
      }

      throw new Error(
        formatFriendlyError(
          result.error,
          "Could not reach the news service. Make sure the dev server is running.",
        ),
      );
    }

    const data = (await result.response.json().catch(() => ({}))) as NewsApiResponse;

    console.log("API response", data);

    if (!result.response.ok) {
      throw new Error(
        formatFriendlyError(
          typeof data.error === "string"
            ? data.error
            : `News request failed (${result.response.status})`,
        ),
      );
    }

    const rawArticles = data.articles ?? [];
    console.log("articles before filter", rawArticles.length);

    const articles = rawArticles
      .map(mapNewsArticle)
      .filter((article): article is Article => article !== null);

    console.log("articles after filter", articles.length);

    if (rawArticles.length > 0 && articles.length === 0) {
      console.warn("[search] all articles dropped by mapNewsArticle", {
        keyword: kw,
        sample: rawArticles[0],
      });
    }

    const searchResult: SearchResult = {
      keyword: data.query?.trim() || kw,
      count: articles.length,
      articles,
      fromCache: Boolean(data.cached),
      partial: Boolean(data.partial),
      warnings: data.warnings ?? [],
    };

    if (articles.length > 0) {
      setClientSearchCache(kw, searchResult);
    }
    saveLocalSearch(searchResult.keyword, searchResult.count);
    return searchResult;
  } catch (error) {
    if (isAbortError(error)) throw error;

    if (isTimeoutError(error)) {
      const cachedOnTimeout = getClientSearchCache(kw);
      if (cachedOnTimeout) {
        return { ...cachedOnTimeout, fromCache: true };
      }
    }

    throw new Error(
      formatFriendlyError(
        error instanceof Error ? error.message : "Search failed",
      ),
    );
  }
}

/** Reads search history from browser localStorage — no network request. */
export function fetchHistory(): { items: HistoryItem[] } {
  return { items: getLocalHistory() };
}

/** Removes one local search history entry by its negative local ID. */
export function deleteHistoryItem(id: number): boolean {
  if (!isLocalHistoryId(id)) return false;
  return deleteLocalHistoryItem(id);
}

/** Aggregates trend stats from browser localStorage — no network request. */
export function fetchTrends(): { trends: TrendPoint[] } {
  return { trends: localTrends() };
}

/** All persisted history entries use negative local IDs. */
export function isLocalHistoryId(id: number): boolean {
  return id < 0;
}
