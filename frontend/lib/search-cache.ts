type CacheEntry<T> = {
  payload: T;
  cachedAt: number;
};

const cache = new Map<string, CacheEntry<unknown>>();

function normalizeKey(query: string): string {
  return query.trim().toLowerCase();
}

export function getSearchCacheTtlMs(): number {
  const raw = process.env.NEWS_CACHE_TTL_MS;
  const parsed = raw ? Number.parseInt(raw, 10) : 120_000;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 120_000;
}

export function getSearchCacheMaxEntries(): number {
  const raw = process.env.NEWS_CACHE_MAX_ENTRIES;
  const parsed = raw ? Number.parseInt(raw, 10) : 50;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 50;
}

export function getSearchCache<T>(query: string): {
  payload: T;
  ageMs: number;
} | null {
  const key = normalizeKey(query);
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;

  const ageMs = Date.now() - entry.cachedAt;
  if (ageMs > getSearchCacheTtlMs()) {
    return null;
  }

  return { payload: entry.payload, ageMs };
}

/** Returns expired entries for stale-while-revalidate fallback. */
export function getStaleSearchCache<T>(query: string): {
  payload: T;
  ageMs: number;
} | null {
  const key = normalizeKey(query);
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  return { payload: entry.payload, ageMs: Date.now() - entry.cachedAt };
}

export function setSearchCache<T>(query: string, payload: T): void {
  const key = normalizeKey(query);
  cache.set(key, { payload, cachedAt: Date.now() });

  const maxEntries = getSearchCacheMaxEntries();
  if (cache.size <= maxEntries) return;

  const oldest = [...cache.entries()].sort(
    (a, b) => a[1].cachedAt - b[1].cachedAt,
  );
  const toRemove = cache.size - maxEntries;
  for (let i = 0; i < toRemove; i += 1) {
    cache.delete(oldest[i][0]);
  }
}
