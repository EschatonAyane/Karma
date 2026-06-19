import type { SearchResult } from "./types";

type CacheEntry = {
  result: SearchResult;
  cachedAt: number;
};

const CACHE_TTL_MS = 2 * 60 * 1000;
const MAX_ENTRIES = 30;

const cache = new Map<string, CacheEntry>();

function normalizeKey(keyword: string): string {
  return keyword.trim().toLowerCase();
}

export function getClientSearchCache(keyword: string): SearchResult | null {
  const key = normalizeKey(keyword);
  const entry = cache.get(key);
  if (!entry) return null;

  if (Date.now() - entry.cachedAt > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }

  if (entry.result.articles.length === 0) {
    return null;
  }

  return entry.result;
}

export function setClientSearchCache(
  keyword: string,
  result: SearchResult,
): void {
  if (result.articles.length === 0) return;

  const key = normalizeKey(keyword);
  cache.set(key, { result, cachedAt: Date.now() });

  if (cache.size <= MAX_ENTRIES) return;

  const oldest = [...cache.entries()].sort(
    (a, b) => a[1].cachedAt - b[1].cachedAt,
  );
  const toRemove = cache.size - MAX_ENTRIES;
  for (let i = 0; i < toRemove; i += 1) {
    cache.delete(oldest[i][0]);
  }
}

export function getClientSearchCacheTtlMs(): number {
  return CACHE_TTL_MS;
}
