"use client";

import { useMemo } from "react";
import type { Headline } from "@/lib/headlines";
import {
  TRENDING_TOPIC_COUNT,
  extractTrendingTopicsFromHeadlines,
  heatPercentForTopicCount,
} from "@/lib/trending-topics";

type Props = {
  headlines: Headline[];
  loading?: boolean;
  activeKeyword?: string | null;
  onSelect: (keyword: string) => void;
};

function TrendingTopicSkeleton({ rank }: { rank: number }) {
  return (
    <li>
      <div className="trending-list-item animate-pulse" aria-hidden>
        <span className="trending-list-rank">{rank}</span>
        <span className="trending-list-body">
          <span className="trending-list-label h-4 w-24 rounded-md bg-accent-muted/30" />
          <span className="trending-heat-track">
            <span className="trending-heat-fill w-1/2 bg-accent-muted/25" />
          </span>
        </span>
      </div>
    </li>
  );
}

export function TrendingTopics({
  headlines,
  loading,
  activeKeyword,
  onSelect,
}: Props) {
  const active = activeKeyword?.trim().toLowerCase() ?? "";

  const topics = useMemo(
    () => extractTrendingTopicsFromHeadlines(headlines, TRENDING_TOPIC_COUNT),
    [headlines],
  );

  const maxCount = topics[0]?.count ?? 0;

  return (
    <section className="trending-sidebar-section" aria-label="Trending topics">
      <div className="trending-sidebar-header">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent-muted/50 text-accent">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4"
            aria-hidden
          >
            <path
              fillRule="evenodd"
              d="M11.983 1.907a.75.75 0 0 0-1.292-.657l-8.5 9.5A.75.75 0 0 0 2.75 12h6.352l-1.208 5.998a.75.75 0 0 0 1.292.657l8.5-9.5A.75.75 0 0 0 17.25 8h-6.352l1.208-5.998Z"
              clipRule="evenodd"
            />
          </svg>
        </span>
        <h2 className="section-title text-base sm:text-base text-foreground">
          Trending Topics
        </h2>
      </div>

      <ol className="trending-sidebar-list">
        {loading &&
          Array.from({ length: TRENDING_TOPIC_COUNT }).map((_, index) => (
            <TrendingTopicSkeleton key={index} rank={index + 1} />
          ))}

        {!loading &&
          topics.map((topic, index) => {
            const isActive = active === topic.keyword.toLowerCase();
            const heat = heatPercentForTopicCount(topic.count, maxCount);
            return (
              <li key={topic.keyword.toLowerCase()}>
                <button
                  type="button"
                  onClick={() => onSelect(topic.keyword)}
                  className={`trending-list-item ${isActive ? "trending-list-item-active" : ""}`}
                  aria-pressed={isActive}
                >
                  <span className="trending-list-rank">{index + 1}</span>
                  <span className="trending-list-body">
                    <span className="trending-list-label">{topic.keyword}</span>
                    <span className="trending-heat-track" aria-hidden>
                      <span
                        className="trending-heat-fill"
                        style={{ width: `${heat}%` }}
                      />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
      </ol>
    </section>
  );
}
