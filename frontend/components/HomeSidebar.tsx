"use client";

import { DailyVerse } from "@/components/DailyVerse";
import { TrendingTopics } from "@/components/TrendingTopics";
import type { Headline } from "@/lib/headlines";

type Props = {
  headlines: Headline[];
  headlinesLoading?: boolean;
  activeKeyword?: string | null;
  onSelect: (keyword: string) => void;
};

export function HomeSidebar({
  headlines,
  headlinesLoading,
  activeKeyword,
  onSelect,
}: Props) {
  return (
    <aside
      className="sidebar-column animate-fade-in-up"
      aria-label="Trending topics and daily verse"
    >
      <TrendingTopics
        headlines={headlines}
        loading={headlinesLoading}
        activeKeyword={activeKeyword}
        onSelect={onSelect}
      />
      <DailyVerse />
    </aside>
  );
}
