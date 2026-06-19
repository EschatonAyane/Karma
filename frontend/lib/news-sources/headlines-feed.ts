import { fetchWithRetry } from "@/lib/fetch-with-retry";
import type { Headline } from "@/lib/headlines";
import { headlineToSearchKeyword } from "@/lib/headlines";

import { parseRssFeedDetailed } from "./rss-parser";
import type { NewsFeedSourceId } from "./types";

const HEADLINES_TIMEOUT_MS = 3_000;
const HEADLINES_LIMIT = 5;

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

function toHeadline(
  article: {
    title: string;
    link: string;
    source: string;
    publishedAt: string;
  },
  index: number,
  sourceName: string,
): Headline | null {
  const title = article.title.trim();
  const searchKeyword = headlineToSearchKeyword(title);
  if (!title || !searchKeyword) return null;

  return {
    id: `${sourceName}-${article.link}-${index}`,
    title,
    source: article.source.trim() || sourceName,
    publishedAt: article.publishedAt,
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

async function fetchHeadlinesFromSource(
  source: HeadlineSourceConfig,
): Promise<Headline[]> {
  const result = await fetchWithRetry(source.url, {
    source: `headlines-${source.feedSource}`,
    timeoutMs: source.timeoutMs ?? HEADLINES_TIMEOUT_MS,
    retries: 0,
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
    console.warn("[headlines] source fetch failed", {
      source: source.name,
      error: result.error,
      status: result.response?.status ?? null,
      durationMs: result.durationMs,
    });
    return [];
  }

  try {
    const xml = await result.response.text();
    const { rawItems, parsedItems } = parseRssFeedDetailed(
      xml,
      source.feedSource,
    );

    const headlines = parsedItems
      .map((article, index) => toHeadline(article, index, source.name))
      .filter((headline): headline is Headline => headline !== null);

    if (rawItems > 0 && parsedItems.length === 0) {
      console.warn("[headlines] RSS items present but none parsed", {
        source: source.name,
        xmlLength: xml.length,
      });
    }

    return headlines;
  } catch (error) {
    console.warn("[headlines] source parse failed", {
      source: source.name,
      error: error instanceof Error ? error.message : String(error),
    });
    return [];
  }
}

export async function fetchTopHeadlines(): Promise<Headline[]> {
  const totalStart = performance.now();
  const headlines = await fetchHeadlinesFromSource(PRIMARY_HEADLINE_SOURCE);
  const result = dedupeHeadlines(headlines).slice(0, HEADLINES_LIMIT);

  console.log("[headlines] fetchTopHeadlines done", {
    durationMs: Math.round(performance.now() - totalStart),
    returned: result.length,
  });

  return result;
}
