import { XMLParser } from "fast-xml-parser";
import { NextRequest, NextResponse } from "next/server";
import { enrichArticlesWithOgMetadata } from "@/lib/og-metadata";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export type NewsArticle = {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  image: string | null;
};

const GOOGLE_NEWS_RSS = "https://news.google.com/rss/search";
const FETCH_TIMEOUT_MS = 20_000;

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
});

function asArray<T>(value: T | T[] | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function textValue(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && "#text" in value) {
    return String((value as { "#text": unknown })["#text"]).trim();
  }
  return "";
}

function extractRssImage(item: Record<string, unknown>): string | null {
  const mediaContent = item["media:content"];
  if (mediaContent && typeof mediaContent === "object") {
    const url = (mediaContent as { "@_url"?: string })["@_url"];
    if (url?.trim()) return url.trim();
  }

  const mediaThumbnail = item["media:thumbnail"];
  if (mediaThumbnail && typeof mediaThumbnail === "object") {
    const url = (mediaThumbnail as { "@_url"?: string })["@_url"];
    if (url?.trim()) return url.trim();
  }

  const enclosure = item.enclosure;
  if (enclosure && typeof enclosure === "object") {
    const enc = enclosure as { "@_url"?: string; "@_type"?: string };
    if (
      enc["@_url"] &&
      (!enc["@_type"] || enc["@_type"].startsWith("image"))
    ) {
      return enc["@_url"].trim();
    }
  }

  const description = textValue(item.description);
  const imgMatch = description.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imgMatch?.[1]?.trim() ?? null;
}

function extractSource(item: Record<string, unknown>, title: string): string {
  const source = textValue(item.source);
  if (source) return source;

  const dashIndex = title.lastIndexOf(" - ");
  if (dashIndex > 0) {
    return title.slice(dashIndex + 3).trim();
  }

  return "Unknown";
}

function cleanTitle(title: string, source: string): string {
  const suffix = ` - ${source}`;
  if (source !== "Unknown" && title.endsWith(suffix)) {
    return title.slice(0, -suffix.length).trim();
  }
  return title;
}

function toIsoDate(pubDate: string): string {
  if (!pubDate) return "";
  const parsed = new Date(pubDate);
  return Number.isNaN(parsed.getTime()) ? pubDate : parsed.toISOString();
}

function parseArticles(xml: string): NewsArticle[] {
  const parsed = xmlParser.parse(xml) as {
    rss?: { channel?: { item?: unknown } };
  };

  const items = asArray<Record<string, unknown>>(
    parsed?.rss?.channel?.item as
      | Record<string, unknown>
      | Record<string, unknown>[]
      | undefined,
  );

  return items
    .map((item) => {
      const rawTitle = textValue(item.title);
      const link = textValue(item.link);
      if (!rawTitle || !link) return null;

      const source = extractSource(item, rawTitle);
      const title = cleanTitle(rawTitle, source);

      return {
        title,
        link,
        source,
        publishedAt: toIsoDate(textValue(item.pubDate)),
        image: extractRssImage(item),
      };
    })
    .filter((article): article is NewsArticle => article !== null);
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query) {
    return NextResponse.json(
      { error: "Missing required query parameter: q" },
      { status: 400 }
    );
  }

  const rssUrl = new URL(GOOGLE_NEWS_RSS);
  rssUrl.searchParams.set("q", query);
  rssUrl.searchParams.set("hl", "en-US");
  rssUrl.searchParams.set("gl", "US");
  rssUrl.searchParams.set("ceid", "US:en");

  try {
    const response = await fetch(rssUrl.toString(), {
      headers: {
        Accept: "application/rss+xml, application/xml, text/xml, */*",
        "User-Agent":
          "Mozilla/5.0 (compatible; NewsPulse/1.0; +https://news.google.com)",
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Google News RSS request failed (${response.status})` },
        { status: 502 }
      );
    }

    const xml = await response.text();
    const parsed = parseArticles(xml).map((article) => ({
      ...article,
      image: article.image ?? null,
    }));

    let articles = parsed;
    let enrichmentError: string | null = null;
    try {
      articles = await enrichArticlesWithOgMetadata(parsed);
    } catch (error) {
      enrichmentError =
        error instanceof Error ? error.message : "enrichment failed";
      // Image enrichment is best-effort; return RSS articles with null images.
    }

    const responseArticles = articles.map((article) => ({
      ...article,
      image: article.image ?? null,
    }));

    const sample =
      responseArticles.find((article) => article.image) ?? responseArticles[0];
    const withImageKey = responseArticles.filter(
      (article) => "image" in article
    ).length;
    const withNonNullImage = responseArticles.filter(
      (article) => article.image
    ).length;

    console.log("[api/news] image pipeline summary:", {
      query,
      parsedCount: parsed.length,
      responseCount: responseArticles.length,
      withImageKey,
      withNonNullImage,
      enrichmentError,
      sample: sample
        ? {
            title: sample.title,
            link: sample.link,
            image: sample.image,
            hasImageKey: "image" in sample,
            inJson: JSON.stringify(sample).includes('"image"'),
          }
        : null,
    });

    return NextResponse.json({
      query,
      articles: responseArticles,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch Google News RSS";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
