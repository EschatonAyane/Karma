"use client";

import { DailyVerse } from "@/components/DailyVerse";
import { TrendingTopics } from "@/components/TrendingTopics";

type Props = {
  activeKeyword?: string | null;
  onSelect: (keyword: string) => void;
};

export function HomeSidebar({ activeKeyword, onSelect }: Props) {
  return (
    <aside
      className="sidebar-column animate-fade-in-up"
      aria-label="Trending topics and daily verse"
    >
      <TrendingTopics activeKeyword={activeKeyword} onSelect={onSelect} />
      <DailyVerse />
    </aside>
  );
}
