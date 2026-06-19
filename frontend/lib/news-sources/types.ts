export type NewsFeedSourceId =
  | "google-news-rss"
  | "reddit"
  | "hacker-news"
  | "gdelt"
  | "bing-news-rss";

export const FEED_SOURCE_LABELS: Record<NewsFeedSourceId, string> = {
  "google-news-rss": "Google News",
  reddit: "Reddit",
  "hacker-news": "Hacker News",
  gdelt: "GDELT",
  "bing-news-rss": "Bing News",
};

export const PARTIAL_SOURCES_WARNING =
  "部分新闻源响应较慢，结果可能不完整";

export type RawNewsArticle = {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  image: string | null;
  summary?: string | null;
  feedSource: NewsFeedSourceId;
};

export type SourceFetchStats = {
  id: NewsFeedSourceId;
  label: string;
  durationMs: number;
  attempts: number;
  articleCount: number;
  success: boolean;
  error: string | null;
};

export type MultiSourceFetchResult = {
  articles: RawNewsArticle[];
  sourceStats: SourceFetchStats[];
  warnings: string[];
  partial: boolean;
};
