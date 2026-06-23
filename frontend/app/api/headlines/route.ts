import { NextResponse } from "next/server";
import type { Headline } from "@/lib/headlines";
import {
  HOMEPAGE_HEADLINE_COUNT,
  fetchTopHeadlines,
} from "@/lib/news-sources/headlines-feed";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const CACHE_TTL_MS = 5 * 60 * 1000;

type CacheEntry = {
  headlines: Headline[];
  cachedAt: number;
};

let cache: CacheEntry | null = null;

function padHeadlinesFromCache(
  headlines: Headline[],
  staleCache: Headline[],
): Headline[] {
  if (headlines.length >= HOMEPAGE_HEADLINE_COUNT) {
    return headlines.slice(0, HOMEPAGE_HEADLINE_COUNT);
  }

  const seen = new Set(headlines.map((item) => item.title.trim().toLowerCase()));
  const padded = [...headlines];

  for (const item of staleCache) {
    const key = item.title.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    padded.push(item);
    if (padded.length >= HOMEPAGE_HEADLINE_COUNT) break;
  }

  return padded.slice(0, HOMEPAGE_HEADLINE_COUNT);
}

export async function GET() {
  const now = Date.now();

  if (cache && now - cache.cachedAt < CACHE_TTL_MS) {
    return NextResponse.json({
      headlines: cache.headlines.slice(0, HOMEPAGE_HEADLINE_COUNT),
      cached: true,
      source: "cache",
    });
  }

  try {
    const { headlines, source } = await fetchTopHeadlines({
      staleCache: cache?.headlines,
    });

    const resolved =
      headlines.length >= HOMEPAGE_HEADLINE_COUNT
        ? headlines
        : cache
          ? padHeadlinesFromCache(headlines, cache.headlines)
          : headlines;

    if (resolved.length > 0) {
      cache = { headlines: resolved, cachedAt: now };
    }

    return NextResponse.json({
      headlines: resolved,
      cached: false,
      source,
    });
  } catch (error) {
    console.error("[api/headlines] fetch failed", {
      error: error instanceof Error ? error.message : String(error),
    });

    if (cache?.headlines.length) {
      console.warn("[api/headlines] serving stale cache after failure", {
        staleCount: cache.headlines.length,
      });
      return NextResponse.json({
        headlines: cache.headlines.slice(0, HOMEPAGE_HEADLINE_COUNT),
        cached: true,
        stale: true,
        source: "cache",
      });
    }

    const { headlines } = await fetchTopHeadlines();
    cache = { headlines, cachedAt: now };

    return NextResponse.json({
      headlines,
      cached: false,
      source: "emergency",
    });
  }
}
