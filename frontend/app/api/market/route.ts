import { NextResponse } from "next/server";
import {
  enrichMarketQuotes,
  fetchMarketQuotes,
} from "@/lib/market-data";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const CACHE_TTL_MS = 45_000;

type CacheEntry = {
  quotes: ReturnType<typeof enrichMarketQuotes>;
  cachedAt: number;
};

let cache: CacheEntry | null = null;

export async function GET() {
  const now = Date.now();

  if (cache && now - cache.cachedAt < CACHE_TTL_MS) {
    return NextResponse.json(cache.quotes);
  }

  try {
    const quotes = enrichMarketQuotes(await fetchMarketQuotes());

    cache = { quotes, cachedAt: now };
    return NextResponse.json(quotes);
  } catch (error) {
    if (cache) {
      console.warn("[api/market] live fetch failed — serving stale cache", {
        error: error instanceof Error ? error.message : String(error),
      });
      return NextResponse.json(cache.quotes);
    }

    console.error("[api/market] fetch failed", error);
    return NextResponse.json(
      { error: "Unable to load market data" },
      { status: 502 },
    );
  }
}
