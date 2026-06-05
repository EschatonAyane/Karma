import { XMLParser } from "fast-xml-parser";

const GOOGLE_NEWS_RSS = "https://news.google.com/rss/search?q=AI&hl=en-US&gl=US&ceid=US:en";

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

const res = await fetch(GOOGLE_NEWS_RSS, {
  headers: { Accept: "application/rss+xml" },
});
const xml = await res.text();
const parsed = xmlParser.parse(xml);
const items = Array.isArray(parsed?.rss?.channel?.item)
  ? parsed.rss.channel.item
  : [parsed?.rss?.channel?.item].filter(Boolean);

const link = textValue(items[0]?.link);
console.log("sample link:", link);

// dynamic import of compiled modules won't work - inline decode test
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function articleIdFromPath(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  const articlesIndex = parts.lastIndexOf("articles");
  if (articlesIndex < 0 || articlesIndex === parts.length - 1) return null;
  return parts[articlesIndex + 1].split("?")[0];
}

const url = new URL(link);
const articleId = articleIdFromPath(url.pathname);
console.log("article id:", articleId?.slice(0, 60) + "...");

async function fetchDecodedBatchExecute(id) {
  const payload =
    '[[["Fbv4je","[\\"garturlreq\\",[[\\"en-US\\",\\"US\\",[\\"FINANCE_TOP_INDICES\\",\\"WEB_TEST_1_0_0\\"],null,null,1,1,\\"US:en\\",null,180,null,null,null,null,null,0,null,null,[1608992183,723341000]],\\"en-US\\",\\"US\\",1,[2,3,4,8],1,0,\\"655000234\\",0,0,null,0],\\"' +
    id +
    '\\"]",null,"generic"]]]';

  const response = await fetch(
    "https://news.google.com/_/DotsSplashUi/data/batchexecute?rpcids=Fbv4je",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
        Referer: "https://news.google.com/",
        "User-Agent": USER_AGENT,
      },
      body: `f.req=${encodeURIComponent(payload)}`,
    }
  );

  console.log("batchexecute status:", response.status);
  const text = await response.text();
  const header = '["garturlres","';
  const startIndex = text.indexOf(header);
  console.log("garturlres found:", startIndex >= 0);
  if (startIndex < 0) {
    console.log("response snippet:", text.slice(0, 500));
    return null;
  }
  const start = startIndex + header.length;
  const end = text.indexOf('",', start);
  const decoded = text.slice(start, end).replace(/\\"/g, '"');
  console.log("decoded url:", decoded);
  return decoded;
}

const decoded = await fetchDecodedBatchExecute(articleId);

if (decoded) {
  const pageRes = await fetch(decoded, {
    headers: { Accept: "text/html", "User-Agent": USER_AGENT },
    redirect: "follow",
  });
  console.log("page status:", pageRes.status, "final url:", pageRes.url);
  const html = await pageRes.text();
  const ogImage = html.match(
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
  );
  console.log("og:image:", ogImage?.[1] ?? "NOT FOUND");
}
