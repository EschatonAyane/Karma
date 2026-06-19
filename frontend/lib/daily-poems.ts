import {
  DAILY_WORDS,
  DAILY_WORDS_STORAGE_KEY,
  formatWordAttribution,
  getLocalDateKey,
  pickRandomWordIndex,
  selectRandomWord,
  type DailyWord,
  type DailyWordCategory,
} from "@/lib/daily-words";

export type { DailyWord, DailyWordCategory };

export {
  DAILY_WORDS,
  DAILY_WORDS_STORAGE_KEY,
  formatWordAttribution,
  getLocalDateKey,
  pickRandomWordIndex,
  selectRandomWord,
};

/** @deprecated Use DailyWord */
export type DailyPoem = {
  content: string;
  author: string;
};

/** @deprecated Use DAILY_WORDS */
export const DAILY_POEMS: DailyPoem[] = DAILY_WORDS.map((word) => ({
  content: word.text,
  author: formatWordAttribution(word),
}));

export const DAILY_POEM_STORAGE_KEY = DAILY_WORDS_STORAGE_KEY;

/** @deprecated Use formatWordAttribution */
export function getPoemAttribution(poem: DailyPoem): {
  author: string;
  title: string | null;
} {
  const match = poem.author.match(/^(.+?)《(.+?)》$/);
  if (match) {
    return { author: match[1].trim(), title: match[2].trim() };
  }
  return { author: poem.author, title: null };
}

/** @deprecated Use pickRandomWordIndex */
export function pickRandomPoemIndex(excludeIndex?: number): number {
  return pickRandomWordIndex(excludeIndex);
}

/** @deprecated Use selectRandomWord */
export function selectRandomPoem(excludeIndex?: number): {
  poem: DailyPoem;
  index: number;
} {
  const { word, index } = selectRandomWord(excludeIndex);
  return {
    poem: { content: word.text, author: formatWordAttribution(word) },
    index,
  };
}
