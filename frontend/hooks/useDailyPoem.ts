"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DAILY_WORDS_STORAGE_KEY,
  LEGACY_DAILY_POEM_STORAGE_KEY,
  formatWordAttribution,
  type DailyWord,
  getLocalDateKey,
  selectRandomWord,
} from "@/lib/daily-words";

type CachedDailyWord = DailyWord & {
  date: string;
  index: number;
};

function normalizeCachedWord(raw: unknown): CachedDailyWord | null {
  if (!raw || typeof raw !== "object") return null;

  const record = raw as Record<string, unknown>;
  const date = typeof record.date === "string" ? record.date : null;
  const text =
    typeof record.text === "string"
      ? record.text
      : typeof record.content === "string"
        ? record.content
        : null;
  const author = typeof record.author === "string" ? record.author : null;
  const source = typeof record.source === "string" ? record.source : "";
  const category = record.category;
  const index = typeof record.index === "number" ? record.index : -1;

  if (!date || !text || !author) return null;

  const validCategory =
    category === "poem" ||
    category === "proverb" ||
    category === "essay" ||
    category === "lyric";

  return {
    date,
    text,
    author,
    source: source || author,
    category: validCategory ? category : "poem",
    index,
  };
}

function readCachedWord(): CachedDailyWord | null {
  if (typeof window === "undefined") return null;

  try {
    const raw =
      window.localStorage.getItem(DAILY_WORDS_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_DAILY_POEM_STORAGE_KEY);
    if (!raw) return null;
    return normalizeCachedWord(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeCachedWord(word: CachedDailyWord) {
  window.localStorage.setItem(DAILY_WORDS_STORAGE_KEY, JSON.stringify(word));
}

export function useDailyPoem() {
  const [word, setWord] = useState<DailyWord | null>(null);
  const [wordIndex, setWordIndex] = useState<number>(-1);

  useEffect(() => {
    const today = getLocalDateKey();
    const cached = readCachedWord();

    if (cached && cached.date === today) {
      setWord({
        text: cached.text,
        author: cached.author,
        source: cached.source,
        category: cached.category,
      });
      setWordIndex(cached.index);
      return;
    }

    const { word: next, index } = selectRandomWord();
    writeCachedWord({ ...next, date: today, index });
    setWord(next);
    setWordIndex(index);
  }, []);

  const refreshWord = useCallback(() => {
    const today = getLocalDateKey();
    const { word: next, index } = selectRandomWord(wordIndex);
    writeCachedWord({ ...next, date: today, index });
    setWord(next);
    setWordIndex(index);
    return next;
  }, [wordIndex]);

  return {
    word,
    refreshWord,
    /** @deprecated Use word */
    poem: word
      ? { content: word.text, author: formatWordAttribution(word) }
      : null,
    /** @deprecated Use refreshWord */
    refreshPoem: refreshWord,
  };
}
