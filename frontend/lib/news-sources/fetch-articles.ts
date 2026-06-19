import { fetchBingNewsArticles } from "./bing-news";
import { fetchGdeltArticles } from "./gdelt";
import { fetchGoogleNewsArticles } from "./google-news";
import { fetchHackerNewsArticles } from "./hacker-news";
import { fetchRedditArticles } from "./reddit";
import type {
  MultiSourceFetchResult,
  RawNewsArticle,
  SourceFetchStats,
} from "./types";
import { PARTIAL_SOURCES_WARNING } from "./types";

function dedupeByUrl(articles: RawNewsArticle[]): RawNewsArticle[] {
  const seen = new Set<string>();
  const result: RawNewsArticle[] = [];

  for (const article of articles) {
    const key = article.link.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(article);
  }

  return result;
}

function logSourceMetrics(query: string, stats: SourceFetchStats[]): void {
  const succeeded = stats.filter((entry) => entry.success).length;
  const failed = stats.length - succeeded;

  console.log("[api/news] source metrics:", {
    query,
    totalSources: stats.length,
    succeeded,
    failed,
    sources: stats.map((entry) => ({
      id: entry.id,
      label: entry.label,
      success: entry.success,
      articleCount: entry.articleCount,
      durationMs: entry.durationMs,
      attempts: entry.attempts,
      error: entry.error,
    })),
  });
}

export async function fetchArticlesFromSources(
  query: string,
): Promise<MultiSourceFetchResult> {
  const settled = await Promise.allSettled([
    fetchGoogleNewsArticles(query),
    fetchRedditArticles(query),
    fetchHackerNewsArticles(query),
    fetchGdeltArticles(query),
    fetchBingNewsArticles(query),
  ]);

  const sourceStats: SourceFetchStats[] = [];
  const warnings: string[] = [];
  let articles: RawNewsArticle[] = [];

  for (const entry of settled) {
    if (entry.status === "rejected") {
      console.warn("[api/news] source rejected:", {
        query,
        reason:
          entry.reason instanceof Error
            ? entry.reason.message
            : String(entry.reason),
      });
      continue;
    }

    const { articles: batch, stats } = entry.value;
    sourceStats.push(stats);
    articles.push(...batch);

    if (!stats.success && stats.error) {
      const isTimeout =
        stats.error.toLowerCase().includes("timeout") ||
        stats.error.toLowerCase().includes("timed out") ||
        stats.error.toLowerCase().includes("aborted");
      console.warn(`[api/news] source slow/unavailable source=${stats.id}`, {
        query,
        durationMs: stats.durationMs,
        error: stats.error,
        timedOut: isTimeout,
      });
    }
  }

  articles = dedupeByUrl(articles);

  const succeeded = sourceStats.filter((s) => s.success).length;
  const failed = sourceStats.length - succeeded;
  const partial = failed > 0 && succeeded > 0;

  if (partial) {
    warnings.unshift(PARTIAL_SOURCES_WARNING);
  }

  if (succeeded === 0 && failed > 0) {
    warnings.push("All news sources were slow or unavailable for this query.");
  }

  logSourceMetrics(query, sourceStats);

  return { articles, sourceStats, warnings, partial };
}
