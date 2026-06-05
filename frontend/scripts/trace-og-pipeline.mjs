/**
 * Traces one article through decode → page fetch → og:image extraction.
 * Run: node frontend/scripts/trace-og-pipeline.mjs
 */

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36";

const OG_IMAGE_PATTERNS = [
  /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
];

function decodeHtmlEntities(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function decodeGoogleNewsUrl(sourceUrl) {
  const pageRes = await fetch(sourceUrl, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
    redirect: "follow",
  });
  const html = await pageRes.text();
  const dataPMatch = html.match(/data-p="([^"]+)"/);
  if (!dataPMatch) return { resolvedUrl: sourceUrl, decodeMethod: "none" };

  const raw = decodeHtmlEntities(dataPMatch[1]).replace(/%.@./g, '["garturlreq",');
  const obj = JSON.parse(raw);
  const payloadObj = obj.slice(0, -6).concat(obj.slice(-2));
  const fReq = JSON.stringify([[["Fbv4je", JSON.stringify(payloadObj), null, "generic"]]]);

  const batchRes = await fetch(
    "https://news.google.com/_/DotsSplashUi/data/batchexecute?rpcids=Fbv4je",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        Referer: sourceUrl,
        "User-Agent": USER_AGENT,
      },
      body: `f.req=${encodeURIComponent(fReq)}`,
    }
  );

  const batchText = await batchRes.text();
  const cleaned = batchText.replace(/^\)\]\}'\n*/, "");
  const outer = JSON.parse(cleaned.split("\n")[0]);
  const inner = JSON.parse(outer[0][2]);
  return { resolvedUrl: inner[1], decodeMethod: "data-p+batchexecute" };
}

function extractOgImage(html, baseUrl) {
  const chunk = html.slice(0, 120_000);
  for (const pattern of OG_IMAGE_PATTERNS) {
    const match = chunk.match(pattern);
    if (match?.[1]) {
      try {
        return new URL(match[1].trim(), baseUrl).toString();
      } catch {
        return null;
      }
    }
  }
  return null;
}

// Step 1: API response
const apiRes = await fetch("http://localhost:3000/api/news?q=Apple", {
  cache: "no-store",
});
const apiData = await apiRes.json();
const sampleFromApi =
  apiData.articles?.find((a) => a.image) ?? apiData.articles?.[0];

console.log("=== 1. API RESPONSE ===");
console.log({
  status: apiRes.status,
  total: apiData.articles?.length,
  withImageKey: apiData.articles?.filter((a) => "image" in a).length,
  withNonNullImage: apiData.articles?.filter((a) => a.image)?.length,
  sample: sampleFromApi,
});

if (!sampleFromApi?.link) {
  console.log("No sample link; stopping.");
  process.exit(0);
}

// Step 2: Manual OG trace on same link
console.log("\n=== 2. MANUAL OG TRACE (same link) ===");
const { resolvedUrl, decodeMethod } = await decodeGoogleNewsUrl(
  sampleFromApi.link
);
console.log({ decodeMethod, resolvedUrl });

const pageRes = await fetch(resolvedUrl, {
  headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
  redirect: "follow",
});
const contentType = pageRes.headers.get("content-type") ?? "";
const html = await pageRes.text();
const ogImage = extractOgImage(html, pageRes.url || resolvedUrl);

console.log({
  pageStatus: pageRes.status,
  contentType,
  htmlLength: html.length,
  ogImageFound: Boolean(ogImage),
  ogImage,
});

console.log("\n=== 3. WHERE IS IMAGE LOST? ===");
if (!ogImage) {
  console.log(
    "LOST AT: og:image extraction — publisher page has no matching meta tag or fetch failed."
  );
} else if (!sampleFromApi.image) {
  console.log(
    "LOST AT: enrichment pipeline — og:image exists manually but API article.image is null."
  );
} else if (!("image" in sampleFromApi)) {
  console.log("LOST AT: API serialization — image not present on response object.");
} else {
  console.log(
    "NOT LOST: image field present in API and og:image extraction succeeded for sample."
  );
}
