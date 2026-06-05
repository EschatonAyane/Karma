import { XMLParser } from "fast-xml-parser";

const GOOGLE_NEWS_RSS =
  "https://news.google.com/rss/search?q=Apple&hl=en-US&gl=US&ceid=US:en";

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
});

function textValue(value) {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && "#text" in value) {
    return String(value["#text"]).trim();
  }
  return "";
}

// Step 1: raw API response
const apiRes = await fetch("http://localhost:3000/api/news?q=Apple", {
  cache: "no-store",
});
const apiData = await apiRes.json();
const first = apiData.articles?.[0];
const withImageKey = apiData.articles?.filter((a) => "image" in a).length ?? 0;
const withNonNullImage =
  apiData.articles?.filter((a) => a.image)?.length ?? 0;

console.log("=== API RESPONSE ===");
console.log("status:", apiRes.status);
console.log("article count:", apiData.articles?.length ?? 0);
console.log("articles with 'image' key:", withImageKey);
console.log("articles with non-null image:", withNonNullImage);
console.log("first article keys:", first ? Object.keys(first) : []);
console.log("first article image value:", first?.image);
console.log(
  "first article JSON has image key:",
  first ? JSON.stringify(first).includes('"image"') : false
);

// Step 2: direct OG extraction on first article link
if (first?.link) {
  const { fetchArticleOgMetadata } = await import(
    "../lib/og-metadata.ts"
  ).catch(() => ({ fetchArticleOgMetadata: null }));

  if (!fetchArticleOgMetadata) {
    console.log("\n=== OG EXTRACTION (via API only) ===");
    console.log("Cannot import TS module directly; checking via timed second request");
  }
}

// Step 3: compare RSS vs enriched - hit API twice, measure timing
const t0 = Date.now();
const fastRes = await fetch("http://localhost:3000/api/news?q=AI", {
  cache: "no-store",
});
const fastData = await fastRes.json();
const elapsed = Date.now() - t0;
const fastWithImage = fastData.articles?.filter((a) => a.image)?.length ?? 0;
const fastHasKey = fastData.articles?.filter((a) => "image" in a).length ?? 0;

console.log("\n=== TIMING CHECK (AI) ===");
console.log("elapsed ms:", elapsed);
console.log("with image key:", fastHasKey);
console.log("with non-null image:", fastWithImage);
