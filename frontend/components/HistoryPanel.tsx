"use client";

import type { HistoryItem } from "@/lib/api";

type Props = {
  items: HistoryItem[];
  onSelect: (id: number, keyword: string) => void;
  activeId?: number;
};

export function HistoryPanel({ items, onSelect, activeId }: Props) {
  if (!items.length) {
    return (
      <p className="text-sm text-[rgb(var(--muted))]">No search history yet.</p>
    );
  }
  return (
    <ul className="max-h-80 space-y-2 overflow-y-auto">
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onSelect(item.id, item.keyword)}
            className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
              activeId === item.id
                ? "border-accent bg-accent/10"
                : "border-slate-200 dark:border-slate-700 hover:border-accent/50"
            }`}
          >
            <span className="font-medium">{item.keyword}</span>
            <span className="mt-1 block text-xs text-[rgb(var(--muted))]">
              {item.article_count} articles ·{" "}
              {new Date(item.searched_at).toLocaleString()}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
