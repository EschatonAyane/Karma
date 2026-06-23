import type { HistoryItem, TrendPoint } from "./types";

const STORAGE_KEY = "newspulse-search-history";

type StoredSearch = {
  keyword: string;
  searched_at: string;
  article_count: number;
};

function readStorage(): StoredSearch[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredSearch =>
        !!item &&
        typeof item === "object" &&
        typeof (item as StoredSearch).keyword === "string" &&
        typeof (item as StoredSearch).searched_at === "string" &&
        typeof (item as StoredSearch).article_count === "number"
    );
  } catch {
    return [];
  }
}

function writeStorage(items: StoredSearch[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 20)));
}

export function saveLocalSearch(keyword: string, articleCount: number) {
  const kw = keyword.trim();
  if (!kw) return;

  const entry: StoredSearch = {
    keyword: kw,
    searched_at: new Date().toISOString(),
    article_count: articleCount,
  };

  const items = readStorage().filter(
    (item) => item.keyword.toLowerCase() !== kw.toLowerCase()
  );
  items.unshift(entry);
  writeStorage(items);
}

export function getLocalHistory(): HistoryItem[] {
  return readStorage().map((item, index) => ({
    id: -(index + 1),
    keyword: item.keyword,
    searched_at: item.searched_at,
    article_count: item.article_count,
  }));
}

export function deleteLocalHistoryItem(id: number): boolean {
  if (id >= 0) return false;

  const items = readStorage();
  const index = Math.abs(id) - 1;
  if (index < 0 || index >= items.length) return false;

  items.splice(index, 1);
  writeStorage(items);
  return true;
}

export function localTrends(): TrendPoint[] {
  const counts = new Map<string, number>();
  for (const item of readStorage()) {
    const key = item.keyword;
    counts.set(key, (counts.get(key) ?? 0) + item.article_count);
  }
  return [...counts.entries()]
    .map(([keyword, count]) => ({ keyword, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);
}
