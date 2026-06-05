const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36";

function isHttpUrl(value: string): boolean {
  return value.startsWith("http://") || value.startsWith("https://");
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function articleIdFromPath(pathname: string): string | null {
  const parts = pathname.split("/").filter(Boolean);
  const articlesIndex = parts.lastIndexOf("articles");
  if (articlesIndex < 0 || articlesIndex === parts.length - 1) return null;
  return parts[articlesIndex + 1].split("?")[0];
}

async function safeFetch(
  url: string,
  init?: RequestInit
): Promise<Response | null> {
  try {
    return await fetch(url, {
      ...init,
      signal: init?.signal ?? AbortSignal.timeout(10_000),
    });
  } catch {
    return null;
  }
}

function parseBatchExecuteResponse(text: string): string | null {
  const markers = ['["garturlres","', '[\\"garturlres\\",\\"'];
  for (const header of markers) {
    const startIndex = text.indexOf(header);
    if (startIndex < 0) continue;

    const start = startIndex + header.length;
    const end = text.indexOf('",', start);
    if (end < 0) continue;

    const decoded = text.slice(start, end).replace(/\\"/g, '"');
    if (isHttpUrl(decoded)) return decoded;
  }

  const cleaned = text.replace(/^\)\]\}'\n*/, "");
  const firstLine = cleaned.split("\n")[0]?.trim();
  if (!firstLine) return null;

  try {
    const outer = JSON.parse(firstLine) as unknown[][];
    const innerStr = outer[0]?.[2];
    if (typeof innerStr !== "string") return null;

    const parsed = JSON.parse(innerStr) as unknown[];
    const url = parsed[1];
    return typeof url === "string" && isHttpUrl(url) ? url : null;
  } catch {
    return null;
  }
}

async function fetchDecodedFromDataP(
  sourceUrl: string,
  html: string
): Promise<string | null> {
  const dataPMatch = html.match(/data-p="([^"]+)"/);
  if (!dataPMatch?.[1]) return null;

  try {
    const raw = decodeHtmlEntities(dataPMatch[1]).replace(
      /%.@./g,
      '["garturlreq",'
    );
    const obj = JSON.parse(raw) as unknown[];
    const payloadObj = obj.slice(0, -6).concat(obj.slice(-2));
    const inner = JSON.stringify(payloadObj);
    const fReq = JSON.stringify([[["Fbv4je", inner, null, "generic"]]]);

    const response = await safeFetch(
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

    if (!response?.ok) return null;

    let text: string;
    try {
      text = await response.text();
    } catch {
      return null;
    }

    return parseBatchExecuteResponse(text);
  } catch {
    return null;
  }
}

async function fetchDecodedBatchExecute(
  sourceUrl: string,
  id: string
): Promise<string | null> {
  const payload =
    '[[["Fbv4je","[\\"garturlreq\\",[[\\"en-US\\",\\"US\\",[\\"FINANCE_TOP_INDICES\\",\\"WEB_TEST_1_0_0\\"],null,null,1,1,\\"US:en\\",null,180,null,null,null,null,null,0,null,null,[1608992183,723341000]],\\"en-US\\",\\"US\\",1,[2,3,4,8],1,0,\\"655000234\\",0,0,null,0],\\"' +
    id +
    '\\"]",null,"generic"]]]';

  try {
    const response = await safeFetch(
      "https://news.google.com/_/DotsSplashUi/data/batchexecute?rpcids=Fbv4je",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
          Referer: sourceUrl,
          "User-Agent": USER_AGENT,
        },
        body: `f.req=${encodeURIComponent(payload)}`,
      }
    );

    if (!response?.ok) return null;

    let text: string;
    try {
      text = await response.text();
    } catch {
      return null;
    }

    return parseBatchExecuteResponse(text);
  } catch {
    return null;
  }
}

export async function decodeGoogleNewsUrl(sourceUrl: string): Promise<string> {
  try {
    let url: URL;
    try {
      url = new URL(sourceUrl);
    } catch {
      return sourceUrl;
    }

    if (url.hostname !== "news.google.com") {
      return sourceUrl;
    }

    const articleId = articleIdFromPath(url.pathname);
    if (!articleId) {
      return sourceUrl;
    }

    try {
      const pageResponse = await safeFetch(sourceUrl, {
        headers: {
          Accept: "text/html,application/xhtml+xml",
          "User-Agent": USER_AGENT,
        },
        redirect: "follow",
        cache: "no-store",
      });

      if (pageResponse?.ok) {
        try {
          const html = await pageResponse.text();
          const fromDataP = await fetchDecodedFromDataP(sourceUrl, html);
          if (fromDataP) return fromDataP;
        } catch {
          // Fall through to legacy batchexecute payload.
        }
      }
    } catch {
      // Fall through to legacy batchexecute payload.
    }

    try {
      const legacy = await fetchDecodedBatchExecute(sourceUrl, articleId);
      if (legacy) return legacy;
    } catch {
      // Return original URL when decode fails.
    }

    return sourceUrl;
  } catch {
    return sourceUrl;
  }
}
