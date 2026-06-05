import { decodeGoogleNewsUrl } from "./decode-google-news-url";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const FETCH_TIMEOUT_MS = 8_000;

const OG_IMAGE_PATTERNS = [
  /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
  /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i,
];

const OG_TITLE_PATTERNS = [
  /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i,
];

export type OgMetadata = {
  image: string | null;
  title: string | null;
};

function isValidUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function resolveUrl(candidate: string, baseUrl: string): string | null {
  try {
    const resolved = new URL(candidate.trim(), baseUrl).toString();
    return isValidUrl(resolved) ? resolved : null;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export function extractOgMetadata(html: string, baseUrl: string): OgMetadata {
  try {
    const chunk = html.slice(0, 120_000);

    let image: string | null = null;
    for (const pattern of OG_IMAGE_PATTERNS) {
      const match = chunk.match(pattern);
      if (match?.[1]) {
        image = resolveUrl(match[1], baseUrl);
        if (image) break;
      }
    }

    let title: string | null = null;
    for (const pattern of OG_TITLE_PATTERNS) {
      const match = chunk.match(pattern);
      if (match?.[1]) {
        const candidate = decodeHtmlEntities(match[1].trim());
        if (candidate) {
          title = candidate;
          break;
        }
      }
    }

    return { image, title };
  } catch {
    return { image: null, title: null };
  }
}

async function safeFetch(
  url: string,
  init?: RequestInit
): Promise<Response | null> {
  try {
    return await fetch(url, {
      ...init,
      signal: init?.signal ?? AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
  } catch {
    return null;
  }
}

export async function fetchArticleOgMetadata(
  articleUrl: string
): Promise<OgMetadata> {
  try {
    const resolvedUrl = await decodeGoogleNewsUrl(articleUrl);
    const response = await safeFetch(resolvedUrl, {
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": USER_AGENT,
      },
      redirect: "follow",
      cache: "no-store",
    });

    if (!response?.ok) {
      return { image: null, title: null };
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (
      !contentType.includes("html") &&
      !contentType.startsWith("text/") &&
      contentType !== ""
    ) {
      return { image: null, title: null };
    }

    let html: string;
    try {
      html = await response.text();
    } catch {
      return { image: null, title: null };
    }

    const meta = extractOgMetadata(html, response.url || resolvedUrl);
    if (process.env.DEBUG_OG_METADATA === "1") {
      console.log("[og-metadata] fetchArticleOgMetadata:", {
        articleUrl,
        resolvedUrl,
        pageStatus: response.status,
        contentType,
        ogImageFound: Boolean(meta.image),
        image: meta.image,
      });
    }
    return meta;
  } catch {
    return { image: null, title: null };
  }
}

export type ArticleWithImage = {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  image: string | null;
};

function normalizeArticle(article: ArticleWithImage): ArticleWithImage {
  return {
    ...article,
    image: article.image ?? null,
  };
}

async function enrichOne(article: ArticleWithImage): Promise<ArticleWithImage> {
  const base = normalizeArticle(article);

  if (base.image) {
    return base;
  }

  try {
    const meta = await fetchArticleOgMetadata(base.link);
    return {
      ...base,
      title: meta.title?.trim() || base.title,
      image: meta.image ?? null,
    };
  } catch {
    return { ...base, image: null };
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
  fallback: (item: T) => R
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let index = 0;

  async function worker() {
    while (true) {
      const current = index;
      index += 1;
      if (current >= items.length) return;

      try {
        results[current] = await mapper(items[current]);
      } catch {
        results[current] = fallback(items[current]);
      }
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker()
  );

  await Promise.allSettled(workers);
  return results;
}

export async function enrichArticlesWithOgMetadata(
  articles: ArticleWithImage[],
  options?: {
    limit?: number;
    concurrency?: number;
  }
): Promise<ArticleWithImage[]> {
  try {
    const limit = options?.limit ?? 24;
    const concurrency = options?.concurrency ?? 6;

    const toEnrich = articles.slice(0, limit).map(normalizeArticle);
    const remainder = articles.slice(limit).map(normalizeArticle);

    const enriched = await mapWithConcurrency(
      toEnrich,
      concurrency,
      enrichOne,
      (article) => ({ ...normalizeArticle(article), image: null })
    );

    const sample = enriched.find((a) => a?.image) ?? enriched[0];
    if (sample) {
      console.log("[og-metadata] sample after extraction:", {
        title: sample.title,
        link: sample.link,
        image: sample.image,
        hasImageKey: "image" in sample,
        ogImageFound: Boolean(sample.image),
      });
    }

    return [...enriched, ...remainder];
  } catch {
    return articles.map(normalizeArticle);
  }
}
