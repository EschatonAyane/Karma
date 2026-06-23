"use client";

import type { HistoryItem } from "@/lib/api";
import { formatDateTime } from "@/lib/format-datetime";

export const HOMEPAGE_HISTORY_VISIBLE_COUNT = 5;

type Props = {
  items: HistoryItem[];
  onSelect: (id: number, keyword: string) => void;
  onDelete: (id: number) => void;
  activeId?: number;
};

export function HistoryPanel({ items, onSelect, onDelete, activeId }: Props) {
  if (!items.length) {
    return (
      <div className="history-panel-body">
        <p className="sidebar-glass rounded-soft border border-dashed border-border-subtle/60 bg-surface-glass/45 px-4 py-6 text-center text-sm text-muted">
          No search history yet.
        </p>
      </div>
    );
  }

  return (
    <div className="history-panel-body">
      <ul className="history-panel-scroll space-y-2.5 pr-1">
        {items.map((item) => (
          <li key={item.id} className="history-panel-item">
            <button
              type="button"
              onClick={() => onSelect(item.id, item.keyword)}
              className={`history-panel-entry sidebar-glass w-full rounded-soft border px-4 py-3 pr-11 text-left text-sm transition-all duration-300 ease-out ${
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
            <button
              type="button"
              className="history-panel-delete"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete search for ${item.keyword}`}
              title="Delete"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
