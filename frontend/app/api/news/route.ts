import { NextRequest, NextResponse } from "next/server";
import { fetchArticlesFromSources } from "@/lib/news-sources/fetch-articles";
import type { ArticleWithImage } from "@/lib/og-metadata";
import { enrichArticlesWithOgMetadata } from "@/lib/og-metadata";
import { serializeError } from "@/lib/serialize-error";
import {
  getSearchCache,
  getStaleSearchCache,
  setSearchCache,
} from "@/lib/search-cache";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export type NewsArticle = {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  image: string | null;
};

type NewsApiPayload = {
  query: string;
  articles: NewsArticle[];
  warnings: string[];
  partial: boolean;
};

async function buildNewsPayload(query: string): Promise<NewsApiPayload> {
  const { articles, warnings, partial } = await fetchArticlesFromSources(query);

  const baseArticles: ArticleWithImage[] = articles.map((article) => ({
    title: article.title,
    link: article.link,
    source: article.source,
    publishedAt: article.publishedAt,
    image: article.image ?? null,
  }));

  let enriched = baseArticles;
  try {
    enriched = await enrichArticlesWithOgMetadata(baseArticles, {
      limit: 8,
      concurrency: 3,
    });
  } catch (error) {
    console.warn("[api/news] OG enrichment error", {
      query,
      articleCount: baseArticles.length,
      ...serializeError(error),
    });
  }

  return {
    query,
    articles: enriched.map((article) => ({
      title: article.title,
      link: article.link,
      source: article.source,
      publishedAt: article.publishedAt,
      image: article.image ?? null,
    })),
    warnings,
    partial,
  };
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query) {
    return NextResponse.json(
      { error: "Missing required query parameter: q" },
      { status: 400 },
    );
  }

  const cached = getSearchCache<NewsApiPayload>(query);
  if (cached && cached.payload.articles.length > 0) {
    return NextResponse.json({
      ...cached.payload,
      cached: true,
      cacheAgeMs: cached.ageMs,
    });
  }

  try {
    const payload = await buildNewsPayload(query);
    if (payload.articles.length > 0) {
      setSearchCache(query, payload);
    }

    return NextResponse.json({
      ...payload,
      cached: false,
    });
  } catch (error) {
    console.warn("[api/news] unexpected pipeline error", {
      query,
      ...serializeError(error),
    });

    const stale = getStaleSearchCache<NewsApiPayload>(query);
    if (stale) {
      console.warn("[api/news] serving stale cache after pipeline failure:", {
        query,
        cacheAgeMs: stale.ageMs,
        ...serializeError(error),
      });
      return NextResponse.json({
        ...stale.payload,
        cached: true,
        cacheAgeMs: stale.ageMs,
        stale: true,
      });
    }

    const message =
      error instanceof Error ? error.message : "Failed to fetch news articles";

    return NextResponse.json({
      query,
      articles: [],
      warnings: [message],
      partial: false,
      cached: false,
    });
  }
}
