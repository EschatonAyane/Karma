import type { Headline } from "@/lib/headlines";
import { HEADLINE_STOP_WORDS } from "@/lib/headlines";
import { HOMEPAGE_HEADLINE_COUNT } from "@/lib/news-sources/headlines-feed";

export { HOMEPAGE_HEADLINE_COUNT };
export const TRENDING_TOPIC_COUNT = 5;

const TRENDING_STOP_WORDS = new Set([
  ...HEADLINE_STOP_WORDS,
  "news",
  "live",
  "update",
  "updates",
  "breaking",
  "watch",
  "read",
  "more",
  "top",
  "best",
  "just",
  "not",
  "all",
  "out",
  "up",
  "your",
  "you",
  "our",
  "us",
  "amid",
  "vs",
  "get",
  "got",
  "its",
  "now",
  "here",
  "there",
  "than",
  "then",
  "also",
  "still",
  "even",
  "only",
  "first",
  "last",
  "year",
  "years",
  "day",
  "days",
  "week",
  "time",
]);

export type TrendingTopic = {
  keyword: string;
  count: number;
};

function sortHeadlinesByDate(items: Headline[]): Headline[] {
  return [...items].sort((a, b) => {
    const timeA = Date.parse(a.publishedAt || "");
    const timeB = Date.parse(b.publishedAt || "");
    const validA = Number.isFinite(timeA) ? timeA : 0;
    const validB = Number.isFinite(timeB) ? timeB : 0;
    return validB - validA;
  });
}

export function getHomepageHeadlines(headlines: Headline[]): Headline[] {
  return sortHeadlinesByDate(headlines).slice(0, HOMEPAGE_HEADLINE_COUNT);
}

function tokenizeTitle(title: string): string[] {
  return title
    .replace(/[^\w\s'-]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter(
      (word) =>
        word.length > 1 &&
        !/^\d+$/.test(word) &&
        !TRENDING_STOP_WORDS.has(word.toLowerCase()),
    );
}

function pickDisplayForm(current: string, next: string): string {
  const currentHasUpper = /[A-Z]/.test(current);
  const nextHasUpper = /[A-Z]/.test(next);
  if (nextHasUpper && !currentHasUpper) return next;
  if (currentHasUpper && !nextHasUpper) return current;
  return next.length > current.length ? next : current;
}

export function extractTrendingTopics(
  headlines: Headline[],
  limit = TRENDING_TOPIC_COUNT,
): TrendingTopic[] {
  const counts = new Map<string, { count: number; display: string }>();

  for (const headline of headlines) {
    for (const token of tokenizeTitle(headline.title)) {
      const key = token.toLowerCase();
      const existing = counts.get(key);

      if (existing) {
        existing.count += 1;
        existing.display = pickDisplayForm(existing.display, token);
      } else {
        counts.set(key, { count: 1, display: token });
      }
    }
  }

  return [...counts.entries()]
    .sort(
      (a, b) =>
        b[1].count - a[1].count ||
        a[1].display.localeCompare(b[1].display, undefined, {
          sensitivity: "base",
        }),
    )
    .slice(0, limit)
    .map(([, value]) => ({
      keyword: value.display,
      count: value.count,
    }));
}

export function extractTrendingTopicsFromHeadlines(
  headlines: Headline[],
  limit = TRENDING_TOPIC_COUNT,
): TrendingTopic[] {
  return extractTrendingTopics(getHomepageHeadlines(headlines), limit);
}

export function heatPercentForTopicCount(
  count: number,
  maxCount: number,
): number {
  if (maxCount <= 0) return 0;
  return Math.max(Math.round((count / maxCount) * 100), 8);
}
