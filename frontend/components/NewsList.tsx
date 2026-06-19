"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { RefObject } from "react";
import type { Article } from "@/lib/api";
import { assignPlaceholdersForPage } from "@/lib/article-placeholder";
import {
  getPageSlice,
  getShowingRange,
  getTotalPages,
} from "@/lib/pagination";
import { SEARCH_SUGGESTIONS } from "@/lib/search-suggestions";
import { NewsCard } from "./NewsCard";
import { ResultsPagination } from "./ResultsPagination";

export function NewsList({
  articles,
  searchKeyword,
  onSuggestionClick,
  scrollTargetRef,
}: {
  articles: Article[];
  searchKeyword?: string | null;
  onSuggestionClick?: (keyword: string) => void;
  scrollTargetRef?: RefObject<HTMLElement | null>;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const filteredArticles = articles;

  const totalPages = getTotalPages(filteredArticles.length);
  const pageArticles = useMemo(
    () => getPageSlice(filteredArticles, currentPage),
    [filteredArticles, currentPage],
  );
  const { start, end } = getShowingRange(currentPage, filteredArticles.length);

  const placeholderByUrl = useMemo(
    () => assignPlaceholdersForPage(pageArticles, searchKeyword),
    [pageArticles, searchKeyword],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchKeyword, articles]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handlePageChange = useCallback(
    (page: number) => {
      const nextPage = Math.min(Math.max(page, 1), totalPages);
      setCurrentPage(nextPage);
      scrollTargetRef?.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [scrollTargetRef, totalPages],
  );

  if (!searchKeyword && !filteredArticles.length) {
    return (
      <div className="card-panel flex flex-col items-center justify-center rounded-soft border border-dashed border-border-subtle/60 px-8 py-16 text-center animate-fade-in">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-muted/50 text-accent shadow-glow">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-6 w-6"
            aria-hidden
          >
            <path
              fillRule="evenodd"
              d="M10.5 3.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM2.25 10.5a8.25 8.25 0 1 1 14.59 5.28l4.69 4.69a.75.75 0 1 1-1.06 1.06l-4.69-4.69A8.25 8.25 0 0 1 2.25 10.5Z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <p className="text-base font-semibold text-foreground">
          Start exploring the news
        </p>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-foreground-secondary">
          Enter a keyword above or pick a trending topic to see real-time
          articles.
        </p>
        {onSuggestionClick && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {SEARCH_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSuggestionClick(s)}
                className="chip"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!filteredArticles.length) {
    return (
      <div className="card-panel flex flex-col items-center justify-center rounded-soft border border-dashed border-border-subtle/60 px-8 py-16 text-center animate-fade-in">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-muted/50 text-accent shadow-glow">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-6 w-6"
            aria-hidden
          >
            <path d="M4.5 3.75a3 3 0 0 0-3 3v.75h21v-.75a3 3 0 0 0-3-3h-15Zm14.25 6h-21v8.25a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V9.75Zm-3.75-5.25a3 3 0 0 1 3 3V9H3.75V6.75a3 3 0 0 1 3-3h11.25Z" />
          </svg>
        </div>
        <p className="text-base font-medium text-foreground-secondary">
          No articles found for &ldquo;{searchKeyword}&rdquo;.
        </p>
        <p className="mt-2 text-sm text-muted">
          Try a different search term or check your spelling.
        </p>
        {onSuggestionClick && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <span className="w-full text-xs font-medium uppercase tracking-wider text-muted">
              Popular picks
            </span>
            {SEARCH_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSuggestionClick(s)}
                className="chip"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="results-count" aria-live="polite">
        Showing {start}–{end} of {filteredArticles.length} article
        {filteredArticles.length === 1 ? "" : "s"}
      </p>

      <div className="stagger-children grid gap-6 sm:gap-7 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
        {pageArticles.map((a, i) => (
          <NewsCard
            key={a.id ?? `${a.url}-${i}`}
            article={a}
            placeholderSrc={placeholderByUrl.get(a.url)}
          />
        ))}
      </div>

      <ResultsPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
