export type Article = {
  id?: number;
  title: string;
  source: string;
  url: string;
  summary: string | null;
  published_at: string | null;
  image?: string | null;
};

export type SearchResult = {
  keyword: string;
  count: number;
  articles: Article[];
  fromCache?: boolean;
  partial?: boolean;
  warnings?: string[];
};

export type HistoryItem = {
  id: number;
  keyword: string;
  searched_at: string;
  article_count: number;
};

export type TrendPoint = {
  keyword: string;
  count: number;
};

export type SearchOptions = {
  signal?: AbortSignal;
  skipCache?: boolean;
};
