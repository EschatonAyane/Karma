const link =
  "https://news.google.com/rss/articles/CBMiWkFVX3lxTE9Ic1pqaHNzUkFQcDFQT00zc2dNdl9zcmt5bFl3X204VHJlMDVfdS1hVDRwdV9PQW9WaWpxdDdnVkhTa0l3bTloRjlGdTBSRU1jNENxOVd5VXp2QQ?oc=5";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36";

const pageRes = await fetch(link, {
  headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
  redirect: "follow",
});
const html = await pageRes.text();
console.log("page status:", pageRes.status, "url:", pageRes.url, "len:", html.length);

const dataPMatch = html.match(/data-p="([^"]+)"/);
console.log("data-p found:", Boolean(dataPMatch));
function decodeHtmlEntities(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

if (dataPMatch) {
  let raw = decodeHtmlEntities(dataPMatch[1]).replace(/%.@./g, '["garturlreq",');
  const obj = JSON.parse(raw);
  const payloadObj = obj.slice(0, -6).concat(obj.slice(-2));
  const inner = JSON.stringify(payloadObj);
  const fReq = JSON.stringify([[["Fbv4je", inner, null, "generic"]]]);

  const batchRes = await fetch(
    "https://news.google.com/_/DotsSplashUi/data/batchexecute?rpcids=Fbv4je",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": USER_AGENT,
        Referer: link,
      },
      body: `f.req=${encodeURIComponent(fReq)}`,
    }
  );

  const batchText = await batchRes.text();
  console.log("batch status:", batchRes.status);
  console.log("batch text:", batchText.slice(0, 800));

  const cleaned = batchText.replace(/^\)\]\}'\n*/, "");
  try {
    const outer = JSON.parse(cleaned.split("\n")[0]);
    const innerStr = outer[0]?.[2];
    if (innerStr) {
      const parsed = JSON.parse(innerStr);
      console.log("decoded url:", parsed[1]);
    }
  } catch (e) {
    console.log("parse error:", e.message);
  }
}
