"use client";

import type { SearchPhase } from "@/hooks/useNewsSearch";

type Props = {
  phase: SearchPhase;
  message: string | null;
  keyword: string | null;
};

export function SearchStatus({ phase, message, keyword }: Props) {
  if (phase === "idle" || !message) return null;

  const isActive = phase === "searching";

  return (
    <div
      className="mt-5 animate-fade-in"
      role="status"
      aria-live="polite"
      aria-busy={isActive}
    >
      <div className="status-glass animate-fade-in">
        {isActive && (
          <div className="h-0.5 w-full overflow-hidden bg-accent-muted/40">
            <div className="h-full w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-accent to-[rgb(142,150,255)]/70 bg-[length:200%_100%]" />
          </div>
        )}
        <p className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-foreground-secondary">
          {isActive && (
            <span
              className="inline-block h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent"
              aria-hidden
            />
          )}
          {phase === "cached" && (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4 shrink-0 text-accent"
              aria-hidden
            >
              <path
                fillRule="evenodd"
                d="M11.983 1.907a.75.75 0 0 0-1.292-.657l-8.5 9.5A.75.75 0 0 0 2.75 12h6.352l-1.208 5.998a.75.75 0 0 0 1.292.657l8.5-9.5A.75.75 0 0 0 17.25 8h-6.352l1.208-5.998Z"
                clipRule="evenodd"
              />
            </svg>
          )}
          <span>
            {keyword && phase === "searching"
              ? `Searching “${keyword}”…`
              : message}
          </span>
        </p>
      </div>
    </div>
  );
}
