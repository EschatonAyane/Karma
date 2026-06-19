"use client";

import { DailyPoem } from "@/components/DailyPoem";

type Props = {
  statusText?: string | null;
  onHome?: () => void;
  onTrending?: () => void;
  onHistory?: () => void;
  onSettings?: () => void;
};

export function BottomNav({
  statusText,
  onHome,
  onTrending,
  onHistory,
  onSettings,
}: Props) {
  return (
    <nav className="bottom-nav" aria-label="Site navigation">
      <div className="bottom-nav-inner">
        <div className="bottom-nav-brand">
          <span className="bottom-nav-logo" aria-hidden>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5"
            >
              <path
                fillRule="evenodd"
                d="M4.125 3C3.089 3 2.25 3.84 2.25 4.875V18a3 3 0 0 0 3 3h15a3 3 0 0 1-3-3V4.875C17.25 3.839 16.41 3 15.375 3H4.125ZM12 9.75a.75.75 0 0 0 0 1.5h3.75a.75.75 0 0 0 0-1.5H12Zm-.75-2.25A.75.75 0 0 1 12 6.75h6.75a.75.75 0 0 1 0 1.5H12A.75.75 0 0 1 11.25 7.5Zm-2.25 6a.75.75 0 0 0 0 1.5h9a.75.75 0 0 0 0-1.5H9Z"
                clipRule="evenodd"
              />
            </svg>
          </span>
          <span className="font-logo text-sm font-bold tracking-logo text-foreground">
            NewsPulse
          </span>
        </div>

        <div className="bottom-nav-links">
          <button type="button" onClick={onHome} className="bottom-nav-link bottom-nav-link-active">
            Home
          </button>
          <button type="button" onClick={onTrending} className="bottom-nav-link">
            Trending
          </button>
          <button type="button" onClick={onHistory} className="bottom-nav-link">
            Saved
          </button>
          <button type="button" onClick={onSettings} className="bottom-nav-link">
            Settings
          </button>
        </div>

        <div className="bottom-nav-actions">
          <span className="tokyo-night-badge">🌙 Tokyo Night</span>
          {statusText ? (
            <span className="bottom-nav-status">{statusText}</span>
          ) : (
            <DailyPoem />
          )}
        </div>
      </div>
    </nav>
  );
}
