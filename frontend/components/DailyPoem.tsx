"use client";

import { useEffect, useRef, useState } from "react";
import { formatWordAttribution } from "@/lib/daily-words";
import { useDailyPoem } from "@/hooks/useDailyPoem";

const AUTHOR_REVEAL_MS = 2000;

export function DailyPoem() {
  const { word } = useDailyPoem();
  const [showAuthor, setShowAuthor] = useState(false);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
      }
    };
  }, []);

  function handleMouseEnter() {
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
    }
    revealTimerRef.current = setTimeout(() => {
      setShowAuthor(true);
    }, AUTHOR_REVEAL_MS);
  }

  function handleMouseLeave() {
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setShowAuthor(false);
  }

  if (!word) return null;

  const attribution = formatWordAttribution(word);

  return (
    <span
      className="daily-poem"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={`今日一言：${word.text}`}
    >
      <span className="daily-poem-line">{word.text}</span>
      <span
        className={`daily-poem-author ${showAuthor ? "daily-poem-author-visible" : ""}`}
        aria-hidden={!showAuthor}
      >
        {attribution}
      </span>
    </span>
  );
}
