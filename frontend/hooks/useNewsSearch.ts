"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  type Article,
  type HistoryItem,
  type TrendPoint,
  deleteHistoryItem,
  fetchHistory,
  fetchTrends,
  searchKeyword,
} from "@/lib/api";
import { isAbortError, isTimeoutError } from "@/lib/friendly-error";
import { PARTIAL_SOURCES_WARNING } from "@/lib/news-sources/types";

export type SearchPhase =
  | "idle"
  | "searching"
  | "cached"
  | "success"
  | "error";

type ExecuteSearchOptions = {
  skipCache?: boolean;
  source?: "submit" | "suggestion" | "retry" | "history";
};

export function useNewsSearch() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [keyword, setKeyword] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [trends, setTrends] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<number>();
  const [searchPhase, setSearchPhase] = useState<SearchPhase>("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [searchWarning, setSearchWarning] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const lastSearchRef = useRef<string | null>(null);
  const lastFailedRef = useRef(false);

  const refreshMeta = useCallback(() => {
    setHistory(fetchHistory().items);
    setTrends(fetchTrends().trends);
  }, []);

  useEffect(() => {
    refreshMeta();
    return () => {
      abortRef.current?.abort();
    };
  }, [refreshMeta]);

  const executeSearch = useCallback(
    async (kw: string, options?: ExecuteSearchOptions) => {
      const trimmed = kw.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const requestId = ++requestIdRef.current;

      setLoading(true);
      setError(null);
      setSearchWarning(null);
      setKeyword(trimmed);
      setActiveHistoryId(undefined);
      setSearchPhase("searching");
      setStatusMessage("Fetching latest articles…");

      try {
        const result = await searchKeyword(trimmed, {
          signal: controller.signal,
          skipCache: options?.skipCache,
        });

        if (requestId !== requestIdRef.current) return;

        console.log("[useNewsSearch] setArticles", {
          keyword: trimmed,
          count: result.articles.length,
          fromCache: result.fromCache,
        });

        setArticles(result.articles);
        lastSearchRef.current = trimmed;
        lastFailedRef.current = false;
        setSearchPhase(result.fromCache ? "cached" : "success");

        setSearchWarning(result.partial ? PARTIAL_SOURCES_WARNING : null);
        setStatusMessage(
          result.fromCache
            ? "Loaded instantly from cache"
            : `Found ${result.count} article${result.count === 1 ? "" : "s"}`,
        );

        refreshMeta();
      } catch (e) {
        if (isAbortError(e) || requestId !== requestIdRef.current) return;

        if (isTimeoutError(e)) {
          console.warn("[useNewsSearch] client timeout — articles not updated", {
            keyword: trimmed,
          });
          setError(null);
          setSearchWarning(PARTIAL_SOURCES_WARNING);
          lastFailedRef.current = false;
          setSearchPhase("success");
          setStatusMessage("Search completed with partial results");
          return;
        }

        const message = e instanceof Error ? e.message : "Search failed";
        setError(message);
        setArticles([]);
        setSearchWarning(null);
        lastFailedRef.current = true;
        setSearchPhase("error");
        setStatusMessage(null);
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [refreshMeta],
  );

  const handleSearch = useCallback(
    (kw: string) => executeSearch(kw, { source: "submit" }),
    [executeSearch],
  );

  const retrySearch = useCallback(() => {
    if (!keyword) return;
    void executeSearch(keyword, { skipCache: true, source: "retry" });
  }, [executeSearch, keyword]);

  const loadHistory = useCallback(async (id: number, kw: string) => {
    const trimmed = kw.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError(null);
    setSearchWarning(null);
    setKeyword(trimmed);
    setActiveHistoryId(id);
    setSearchPhase("searching");
    setStatusMessage("Loading search history…");

    try {
      const result = await searchKeyword(trimmed, {
        signal: controller.signal,
      });
      if (requestId !== requestIdRef.current) return;
      setArticles(result.articles);
      lastSearchRef.current = trimmed;
      lastFailedRef.current = false;
      setSearchPhase(result.fromCache ? "cached" : "success");
      setSearchWarning(result.partial ? PARTIAL_SOURCES_WARNING : null);
      setStatusMessage(
        result.fromCache
          ? "Loaded instantly from cache"
          : `Found ${result.count} article${result.count === 1 ? "" : "s"}`,
      );
    } catch (e) {
      if (isAbortError(e) || requestId !== requestIdRef.current) return;
      if (isTimeoutError(e)) {
        setError(null);
        setSearchWarning(PARTIAL_SOURCES_WARNING);
        setSearchPhase("success");
        setStatusMessage("Search completed with partial results");
        return;
      }
      const message =
        e instanceof Error ? e.message : "Failed to load history";
      setError(message);
      setArticles([]);
      lastFailedRef.current = true;
      setSearchPhase("error");
      setStatusMessage(null);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const deleteHistory = useCallback(
    (id: number) => {
      if (!deleteHistoryItem(id)) return;

      if (activeHistoryId === id) {
        setActiveHistoryId(undefined);
      }

      refreshMeta();
    },
    [activeHistoryId, refreshMeta],
  );

  return {
    articles,
    keyword,
    history,
    trends,
    loading,
    error,
    activeHistoryId,
    searchPhase,
    statusMessage,
    searchWarning,
    handleSearch,
    retrySearch,
    loadHistory,
    deleteHistory,
  };
}
