import { NextResponse } from "next/server";
import type { Headline } from "@/lib/headlines";
import { fetchTopHeadlines } from "@/lib/news-sources/headlines-feed";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const CACHE_TTL_MS = 5 * 60 * 1000;

type CacheEntry = {
  headlines: Headline[];
  cachedAt: number;
};

let cache: CacheEntry | null = null;

export async function GET() {
  const now = Date.now();
  if (cache && now - cache.cachedAt < CACHE_TTL_MS) {
    return NextResponse.json({
      headlines: cache.headlines,
      cached: true,
    });
  }

  const headlines = await fetchTopHeadlines();

  if (headlines.length > 0) {
    cache = { headlines, cachedAt: now };
  } else if (cache) {
    console.warn("[api/headlines] live fetch empty — serving stale cache", {
      staleCount: cache.headlines.length,
    });
    return NextResponse.json({
      headlines: cache.headlines,
      cached: true,
      stale: true,
    });
  }

  return NextResponse.json({
    headlines,
    cached: false,
  });
}
