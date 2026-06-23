"use client";

import { useRef } from "react";
import { BottomNav } from "@/components/BottomNav";
import { HomepageBottomSection } from "@/components/HomepageBottomSection";
import { HomeSidebar } from "@/components/HomeSidebar";
import { NewsList } from "@/components/NewsList";
import { NewsSkeleton } from "@/components/LoadingSkeleton";
import { SearchBar } from "@/components/SearchBar";
import { SearchError } from "@/components/SearchError";
import { SearchStatus } from "@/components/SearchStatus";
import { SearchWarning } from "@/components/SearchWarning";
import { BeijingGreeting } from "@/components/BeijingGreeting";
import { TodaysHeadlines } from "@/components/TodaysHeadlines";
import { useHeadlines } from "@/hooks/useHeadlines";
import { useNewsSearch } from "@/hooks/useNewsSearch";

export default function HomePage() {
  const headlinesRef = useRef<HTMLDivElement>(null);
  const trendingRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLElement>(null);
  const resultsRef = useRef<HTMLElement>(null);

  const {
    articles,
    keyword,
    history,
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
  } = useNewsSearch();
  const { headlines, loading: headlinesLoading } = useHeadlines();

  function scrollTo(ref: React.RefObject<HTMLElement | HTMLDivElement | null>) {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const bottomStatus =
    loading && keyword
      ? `Searching "${keyword}"…`
      : statusMessage && searchPhase !== "idle"
        ? statusMessage
        : null;

  return (
    <>
      <main className="page-shell mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <header className="mb-8 animate-fade-in">
          <h1 className="font-logo text-display-sm text-foreground text-glow sm:text-display-md">
            Karma
          </h1>
          <p className="mt-2 max-w-lg text-sm font-normal leading-relaxed tracking-body text-foreground-secondary sm:text-base">
            Real-time keyword news from Google News
          </p>
        </header>

        <BeijingGreeting />

        <section className="mb-8 animate-fade-in-up">
          <SearchBar onSearch={handleSearch} loading={loading} />
          <SearchStatus
            phase={searchPhase}
            message={statusMessage}
            keyword={keyword}
          />
          {searchWarning && !loading && <SearchWarning message={searchWarning} />}
          {error && (
            <SearchError
              message={error}
              onRetry={retrySearch}
              retrying={loading && searchPhase === "searching"}
            />
          )}
        </section>

        <div className="homepage-columns mb-12 grid items-stretch gap-6 lg:grid-cols-[1fr_280px] lg:gap-8">
          <div ref={headlinesRef} className="flex min-h-0 flex-col">
            <TodaysHeadlines
              headlines={headlines}
              loading={headlinesLoading}
              onSelect={handleSearch}
            />
          </div>
          <div ref={trendingRef} className="flex min-h-0 flex-col">
            <HomeSidebar
              headlines={headlines}
              headlinesLoading={headlinesLoading}
              activeKeyword={keyword}
              onSelect={handleSearch}
            />
          </div>
        </div>

        <section ref={resultsRef} className="mb-12">
          <div className="mb-6 space-y-1">
            <h2 className="section-title">
              {keyword ? `Results: ${keyword}` : "News dashboard"}
            </h2>
            <p className="section-subtitle">
              {keyword
                ? "Latest articles matching your search"
                : "Search a keyword to discover trending stories"}
            </p>
          </div>
          {loading ? (
            <NewsSkeleton />
          ) : (
            <NewsList
              articles={articles}
              searchKeyword={keyword}
              onSuggestionClick={handleSearch}
              scrollTargetRef={resultsRef}
            />
          )}
        </section>

        <section ref={historyRef} className="pb-4">
          <HomepageBottomSection
            history={history}
            activeHistoryId={activeHistoryId}
            onHistorySelect={loadHistory}
            onHistoryDelete={deleteHistory}
            onMarketSelect={handleSearch}
          />
        </section>
      </main>

      <BottomNav
        statusText={bottomStatus}
        onHome={() => scrollTo(resultsRef)}
        onTrending={() => scrollTo(trendingRef)}
        onHistory={() => scrollTo(historyRef)}
      />
    </>
  );
}
