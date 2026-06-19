"use client";

import { TRENDING_TOPICS } from "@/lib/trending-topics";

const VISIBLE_TOPIC_COUNT = 5;

function heatPercentForRank(rank: number): number {
  return Math.max(100 - (rank - 1) * 10, 0);
}

type Props = {
  activeKeyword?: string | null;
  onSelect: (keyword: string) => void;
};

export function TrendingTopics({ activeKeyword, onSelect }: Props) {
  const active = activeKeyword?.trim().toLowerCase() ?? "";
  const topics = TRENDING_TOPICS.slice(0, VISIBLE_TOPIC_COUNT);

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
        <h2 className="text-base text-foreground">
          Trending Topics
        </h2>
      </div>

      <ol className="trending-sidebar-list">
        {topics.map((topic, index) => {
          const isActive = active === topic.toLowerCase();
          const heat = heatPercentForRank(index + 1);
          return (
            <li key={topic}>
              <button
                type="button"
                onClick={() => onSelect(topic)}
                className={`trending-list-item ${isActive ? "trending-list-item-active" : ""}`}
                aria-pressed={isActive}
              >
                <span className="trending-list-rank">{index + 1}</span>
                <span className="trending-list-body">
                  <span className="trending-list-label">{topic}</span>
                  <span
                    className="trending-heat-track"
                    aria-hidden
                  >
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
