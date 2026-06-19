import { XMLParser } from "fast-xml-parser";

import { serializeError } from "@/lib/serialize-error";
import type { NewsFeedSourceId, RawNewsArticle } from "./types";

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  // Google News RSS contains many HTML entities in descriptions.
  processEntities: {
    maxTotalExpansions: 10_000,
    maxExpandedLength: 500_000,
  },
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

function extractPublisherSource(
  item: Record<string, unknown>,
  title: string,
): string {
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

function extractItemLink(item: Record<string, unknown>): string {
  const link = textValue(item.link);
  if (link) return link;

  const guid = item.guid;
  if (typeof guid === "string" && guid.startsWith("http")) {
    return guid.trim();
  }
  if (guid && typeof guid === "object") {
    const guidText = textValue(guid);
    if (guidText.startsWith("http")) return guidText;
  }

  return "";
}

export function getRawRssItemCount(xml: string): number {
  try {
    const parsed = xmlParser.parse(xml) as {
      rss?: { channel?: { item?: unknown } };
    };
    return asArray<Record<string, unknown>>(
      parsed?.rss?.channel?.item as
        | Record<string, unknown>
        | Record<string, unknown>[]
        | undefined,
    ).length;
  } catch {
    return 0;
  }
}

export type RssParseResult = {
  rawItems: number;
  parsedItems: RawNewsArticle[];
};

export function parseRssFeedDetailed(
  xml: string,
  feedSource: NewsFeedSourceId,
): RssParseResult {
  const rawItems = getRawRssItemCount(xml);
  return {
    rawItems,
    parsedItems: parseRssFeed(xml, feedSource),
  };
}

export function parseRssFeed(
  xml: string,
  feedSource: NewsFeedSourceId,
): RawNewsArticle[] {
  try {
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
        try {
          const rawTitle = textValue(item.title);
          const link = extractItemLink(item);
          if (!rawTitle || !link) return null;

          const publisher = extractPublisherSource(item, rawTitle);
          const title = cleanTitle(rawTitle, publisher);

          return {
            title,
            link,
            source: publisher,
            publishedAt: toIsoDate(textValue(item.pubDate)),
            image: extractRssImage(item),
            feedSource,
          };
        } catch (error) {
          console.warn("RSS Item Parse Error", {
            feedSource,
            ...serializeError(error),
            itemPreview: JSON.stringify(item).slice(0, 300),
          });
          return null;
        }
      })
      .filter((article): article is RawNewsArticle => article !== null);
  } catch (error) {
    console.warn("RSS Parse Error", {
      feedSource,
      xmlLength: xml.length,
      xmlPreview: xml.slice(0, 500),
      ...serializeError(error),
    });
    return [];
  }
}
