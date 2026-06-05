"use client";

import { useCallback, useEffect, useState } from "react";
import { HistoryPanel } from "@/components/HistoryPanel";
import { NewsList } from "@/components/NewsList";
import { NewsSkeleton } from "@/components/LoadingSkeleton";
import { SearchBar } from "@/components/SearchBar";
import { TrendsChart } from "@/components/TrendsChart";
import { useTheme } from "@/components/ThemeProvider";
import {
  type Article,
  type HistoryItem,
  type TrendPoint,
  fetchHistory,
  fetchHistoryArticles,
  fetchTrends,
  isLocalHistoryId,
  searchKeyword,
} from "@/lib/api";

export default function HomePage() {
  const { theme, toggle } = useTheme();
  const [articles, setArticles] = useState<Article[]>([]);
  const [keyword, setKeyword] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<number>();

  const refreshMeta = useCallback(async () => {
    try {
      const [h, t] = await Promise.all([fetchHistory(), fetchTrends()]);
      setHistory(h.items);
      setTrends(t.trends);
    } catch {
      // History and trends are optional when the FastAPI backend is offline.
    }
  }, []);

  useEffect(() => {
    refreshMeta();
  }, [refreshMeta]);

  async function handleSearch(kw: string) {
    setLoading(true);
    setError(null);
    setKeyword(kw);
    setActiveHistoryId(undefined);
    try {
      const result = await searchKeyword(kw);
      setArticles(result.articles);
      await refreshMeta();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadHistory(id: number, kw: string) {
    setLoading(true);
    setError(null);
    setKeyword(kw);
    setActiveHistoryId(id);
    try {
      if (isLocalHistoryId(id)) {
        const result = await searchKeyword(kw);
        setArticles(result.articles);
        return;
      }

      try {
        const items = await fetchHistoryArticles(id);
        setArticles(items);
      } catch {
        const result = await searchKeyword(kw);
        setArticles(result.articles);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load history");
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">NewsPulse</h1>
          <p className="mt-1 text-[rgb(var(--muted))]">
            Real-time keyword news from Google News
          </p>
        </div>
        <button
          type="button"
          onClick={toggle}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600"
        >
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </header>

      <section className="mb-10 rounded-2xl border border-slate-200/70 bg-surface-elevated p-6 dark:border-slate-700/70">
        <SearchBar onSearch={handleSearch} loading={loading} />
        {error && (
          <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="mb-4 text-xl font-semibold">
            {keyword ? `Results: ${keyword}` : "News dashboard"}
          </h2>
          {loading ? (
            <NewsSkeleton />
          ) : (
            <NewsList articles={articles} searchKeyword={keyword} />
          )}
        </section>

        <aside className="space-y-8">
          <div className="rounded-2xl border border-slate-200/70 bg-surface-elevated p-5 dark:border-slate-700/70">
            <h2 className="mb-3 text-lg font-semibold">Search history</h2>
            <HistoryPanel
              items={history}
              onSelect={loadHistory}
              activeId={activeHistoryId}
            />
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-surface-elevated p-5 dark:border-slate-700/70">
            <h2 className="mb-3 text-lg font-semibold">Trend statistics</h2>
            <TrendsChart trends={trends} />
          </div>
        </aside>
      </div>
    </main>
  );
}
