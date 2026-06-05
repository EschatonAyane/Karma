import {
  getLocalHistory,
  localTrends,
  saveLocalSearch,
} from "./local-history";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://127.0.0.1:8000";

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

type NewsApiArticle = {
  title?: string;
  link?: string;
  source?: string;
  publishedAt?: string;
  image?: string | null;
};

type NewsApiResponse = {
  query?: string;
  articles?: NewsApiArticle[];
  error?: string;
};

function mapNewsArticle(item: NewsApiArticle): Article | null {
  const title = item.title?.trim();
  const link = item.link?.trim();
  if (!title || !link) return null;

  const image = item.image?.trim() || null;

  return {
    title,
    source: item.source?.trim() || "Unknown",
    url: link,
    summary: null,
    published_at: item.publishedAt?.trim() || null,
    image,
  };
}

async function backendRequest<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const detail =
      typeof body.detail === "string"
        ? body.detail
        : `Request failed (${res.status})`;
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function searchKeyword(keyword: string): Promise<SearchResult> {
  const kw = keyword.trim();
  if (!kw) {
    throw new Error("Keyword is required");
  }

  const q = encodeURIComponent(kw);
  let res: Response;
  try {
    res = await fetch(`/api/news?q=${q}`, { cache: "no-store" });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Network request failed";
    throw new Error(
      message === "Failed to fetch"
        ? "Could not reach /api/news. Make sure the Next.js dev server is running."
        : message
    );
  }

  const data = (await res.json().catch(() => ({}))) as NewsApiResponse;

  if (!res.ok) {
    throw new Error(
      typeof data.error === "string"
        ? data.error
        : `News request failed (${res.status})`
    );
  }

  const articles = (data.articles ?? [])
    .map(mapNewsArticle)
    .filter((article): article is Article => article !== null);

  const result: SearchResult = {
    keyword: data.query?.trim() || kw,
    count: articles.length,
    articles,
  };

  saveLocalSearch(result.keyword, result.count);
  return result;
}

export async function fetchHistory(): Promise<{ items: HistoryItem[] }> {
  try {
    const data = await backendRequest<{ items: HistoryItem[] }>("/history");
    const remote = data.items ?? [];
    if (remote.length > 0) {
      return { items: remote };
    }
  } catch {
    // Backend optional — fall back to browser history.
  }
  return { items: getLocalHistory() };
}

export async function fetchTrends(): Promise<{ trends: TrendPoint[] }> {
  try {
    const data = await backendRequest<{ trends: TrendPoint[] }>("/trends");
    const remote = data.trends ?? [];
    if (remote.length > 0) {
      return { trends: remote };
    }
  } catch {
    // Backend optional — fall back to local aggregates.
  }
  return { trends: localTrends() };
}

export async function fetchHistoryArticles(searchId: number): Promise<Article[]> {
  const items = await backendRequest<
    Array<{
      id?: number;
      title: string;
      source: string;
      url: string;
      summary: string | null;
      published_at: string | null;
      thumbnail_url?: string | null;
    }>
  >(`/history/${searchId}/articles`);

  return items.map((item) => {
    const image = item.thumbnail_url?.trim() || null;
    return {
      id: item.id,
      title: item.title,
      source: item.source,
      url: item.url,
      summary: item.summary,
      published_at: item.published_at,
      image,
    };
  });
}

export function isLocalHistoryId(id: number): boolean {
  return id < 0;
}
