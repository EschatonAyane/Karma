export type Headline = {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  searchKeyword: string;
};

export const HEADLINE_STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "by",
  "from",
  "as",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "could",
  "should",
  "may",
  "might",
  "must",
  "shall",
  "can",
  "need",
  "after",
  "before",
  "over",
  "under",
  "about",
  "into",
  "through",
  "during",
  "how",
  "why",
  "what",
  "when",
  "where",
  "who",
  "which",
  "that",
  "this",
  "these",
  "those",
  "it",
  "its",
  "their",
  "they",
  "them",
  "he",
  "she",
  "his",
  "her",
  "new",
  "says",
  "say",
  "said",
  "report",
  "reports",
]);

/** Derive a concise search query from a headline title. */
export function headlineToSearchKeyword(title: string): string {
  const normalized = title.trim();
  if (!normalized) return "";

  const primary =
    normalized.split(/\s[-–—|:]\s/)[0]?.trim() ||
    normalized.split(/\.\s+/)[0]?.trim() ||
    normalized;

  const words = primary
    .replace(/[^\w\s'-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !HEADLINE_STOP_WORDS.has(word.toLowerCase()));

  if (words.length === 0) {
    return primary.slice(0, 48).trim();
  }

  return words.slice(0, 5).join(" ");
}
