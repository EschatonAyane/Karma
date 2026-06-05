const link =
  "https://news.google.com/rss/articles/CBMiWkFVX3lxTE9Ic1pqaHNzUkFQcDFQT00zc2dNdl9zcmt5bFl3X204VHJlMDVfdS1hVDRwdV9PQW9WaWpxdDdnVkhTa0l3bTloRjlGdTBSRU1jNENxOVd5VXp2QQ?oc=5";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function decodeHtmlEntities(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}

const page = await fetch(link, {
  headers: { "User-Agent": UA },
  redirect: "follow",
});
const html = await page.text();
const m = html.match(/data-p="([^"]+)"/);
console.log("google page:", page.status, "data-p:", Boolean(m));

const obj = JSON.parse(
  decodeHtmlEntities(m[1]).replace(/%.@./g, '["garturlreq",')
);
const fReq = JSON.stringify([
  [["Fbv4je", JSON.stringify(obj.slice(0, -6).concat(obj.slice(-2))), null, "generic"]],
]);
const batch = await fetch(
  "https://news.google.com/_/DotsSplashUi/data/batchexecute?rpcids=Fbv4je",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": UA,
      Referer: link,
    },
    body: `f.req=${encodeURIComponent(fReq)}`,
  }
);
const bt = await batch.text();
const outer = JSON.parse(bt.replace(/^\)\]\}'\n*/, "").split("\n")[0]);
const pub = JSON.parse(outer[0][2])[1];
console.log("publisher:", pub);

const t0 = Date.now();
let art;
try {
  art = await fetch(pub, {
    headers: { "User-Agent": UA, Accept: "text/html" },
    signal: AbortSignal.timeout(8000),
  });
} catch (error) {
  console.log("publisher fetch FAILED:", error.message, "ms:", Date.now() - t0);
  process.exit(0);
}

console.log(
  "publisher status:",
  art.status,
  "ctype:",
  art.headers.get("content-type"),
  "ms:",
  Date.now() - t0
);

const pageHtml = await art.text();
const og = pageHtml.match(
  /property=["']og:image["'][^>]+content=["']([^"']+)["']/i
);
console.log("og:image found:", Boolean(og?.[1]), og?.[1]?.slice(0, 80) ?? null);
