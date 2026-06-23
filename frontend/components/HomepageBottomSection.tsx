"use client";

import { useEffect, useRef, useState } from "react";
import type { HistoryItem } from "@/lib/api";
import { HistoryPanel } from "@/components/HistoryPanel";
import { MarketPulse } from "@/components/MarketPulse";

type Props = {
  history: HistoryItem[];
  activeHistoryId?: number;
  onHistorySelect: (id: number, keyword: string) => void;
  onHistoryDelete: (id: number) => void;
  onMarketSelect: (keyword: string) => void;
};

function shouldSyncHeights(): boolean {
  return window.matchMedia("(min-width: 1024px)").matches;
}

export function HomepageBottomSection({
  history,
  activeHistoryId,
  onHistorySelect,
  onHistoryDelete,
  onMarketSelect,
}: Props) {
  const marketPulseRef = useRef<HTMLElement>(null);
  const [historyHeight, setHistoryHeight] = useState<number | null>(null);

  useEffect(() => {
    const node = marketPulseRef.current;
    if (!node) return;

    const syncHeight = () => {
      if (!shouldSyncHeights()) {
        setHistoryHeight(null);
        return;
      }

      setHistoryHeight(node.offsetHeight);
    };

    syncHeight();

    const observer = new ResizeObserver(syncHeight);
    observer.observe(node);
    window.addEventListener("resize", syncHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncHeight);
    };
  }, []);

  return (
    <div className="homepage-bottom-grid">
      <div
        className="homepage-bottom-card card-panel card-panel-hover p-6 sm:p-7"
        style={historyHeight ? { height: historyHeight } : undefined}
      >
        <h2 className="section-title mb-5 shrink-0">Search history</h2>
        <HistoryPanel
          items={history}
          onSelect={onHistorySelect}
          onDelete={onHistoryDelete}
          activeId={activeHistoryId}
        />
      </div>
      <MarketPulse ref={marketPulseRef} onSelect={onMarketSelect} />
    </div>
  );
}
