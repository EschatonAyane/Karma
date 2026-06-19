"use client";

import type { HistoryItem } from "@/lib/api";
import { formatDateTime } from "@/lib/format-datetime";

type Props = {
  items: HistoryItem[];
  onSelect: (id: number, keyword: string) => void;
  activeId?: number;
};

export function HistoryPanel({ items, onSelect, activeId }: Props) {
  if (!items.length) {
    return (
      <p className="sidebar-glass rounded-soft border border-dashed border-border-subtle/60 bg-surface-glass/45 px-4 py-6 text-center text-sm text-muted">
        No search history yet.
      </p>
    );
  }
  return (
    <ul className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onSelect(item.id, item.keyword)}
            className={`sidebar-glass w-full rounded-soft border px-4 py-3 text-left text-sm transition-all duration-300 ease-out ${
              activeId === item.id
                ? "border-accent/40 bg-accent-muted/50 shadow-glow"
                : "border-border-subtle/60 bg-surface-glass/20 hover:border-accent/30 hover:bg-accent-muted/30 hover:shadow-soft"
            }`}
          >
            <span className="font-semibold text-foreground">{item.keyword}</span>
            <span className="mt-1 block text-xs font-medium text-muted">
              {item.article_count} articles ·{" "}
              {formatDateTime(item.searched_at)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
