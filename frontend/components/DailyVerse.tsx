"use client";

import { useState } from "react";
import { formatWordAttribution } from "@/lib/daily-words";
import { useDailyPoem } from "@/hooks/useDailyPoem";

function formatWordLines(text: string): string[] {
  const parts = text.split("，").map((part) => part.trim()).filter(Boolean);
  if (parts.length <= 1) return [text];

  return parts.map((part, index) =>
    index < parts.length - 1 ? `${part}，` : part,
  );
}

export function DailyVerse() {
  const { word, refreshWord } = useDailyPoem();
  const [isFading, setIsFading] = useState(false);

  if (!word) return null;

  const lines = formatWordLines(word.text);
  const attribution = formatWordAttribution(word);

  function handleRefresh() {
    if (isFading) return;

    setIsFading(true);
    window.setTimeout(() => {
      refreshWord();
      setIsFading(false);
    }, 280);
  }

  return (
    <div className="sidebar-daily-verse" aria-label="Daily words">
      <div className="sidebar-daily-verse-divider" aria-hidden />
      <div className="daily-verse-row">
        <div
          className={`daily-verse-content ${isFading ? "daily-verse-content-fading" : ""}`}
        >
          <blockquote className="daily-verse-line">
            {lines.map((line, index) => (
              <span key={index} className="block">
                {line}
              </span>
            ))}
          </blockquote>
          <footer className="daily-verse-meta">
            <span>{attribution}</span>
          </footer>
        </div>
        <button
          type="button"
          className="daily-verse-refresh"
          onClick={handleRefresh}
          aria-label="换一句"
          title="换一句"
        >
          ↻
        </button>
      </div>
    </div>
  );
}
