import asyncio
import re
from urllib.parse import urljoin, urlparse

import httpx

OG_PATTERNS = [
    re.compile(
        r'<meta[^>]+property=["\']og:image(?::secure_url)?["\'][^>]+content=["\']([^"\']+)["\']',
        re.I,
    ),
    re.compile(
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image(?::secure_url)?["\']',
        re.I,
    ),
    re.compile(
        r'<meta[^>]+name=["\']twitter:image(?::src)?["\'][^>]+content=["\']([^"\']+)["\']',
        re.I,
    ),
    re.compile(
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']twitter:image(?::src)?["\']',
        re.I,
    ),
]

USER_AGENT = "Mozilla/5.0 (compatible; NewsPulse/1.0)"


def is_valid_image_url(url: str | None) -> bool:
    if not url:
        return False
    try:
        parsed = urlparse(url.strip())
        return parsed.scheme in ("http", "https") and bool(parsed.netloc)
    except Exception:
        return False


def normalize_thumbnail_url(url: str | None) -> str | None:
    if not is_valid_image_url(url):
        return None
    return str(url).strip()[:2048]


def extract_og_image(html: str, base_url: str) -> str | None:
    chunk = html[:100_000]
    for pattern in OG_PATTERNS:
        match = pattern.search(chunk)
        if match:
            candidate = match.group(1).strip()
            if candidate:
                resolved = urljoin(base_url, candidate)
                if is_valid_image_url(resolved):
                    return resolved
    return None


async def fetch_og_image(
    url: str, client: httpx.AsyncClient
) -> str | None:
    if not is_valid_image_url(url):
        return None
    try:
        resp = await client.get(url)
        if resp.status_code >= 400:
            return None
        content_type = resp.headers.get("content-type", "")
        if "html" not in content_type.lower() and not content_type.startswith("text/"):
            return None
        return extract_og_image(resp.text, str(resp.url))
    except Exception:
        return None


async def resolve_thumbnails(
    items: list[dict],
    *,
    max_concurrency: int = 8,
    overall_timeout: float = 12.0,
) -> list[dict]:
    results = [dict(item) for item in items]
    pending = [
        i
        for i, item in enumerate(results)
        if not item.get("thumbnail_url") and item.get("url")
    ]
    if not pending:
        return results

    sem = asyncio.Semaphore(max_concurrency)
    headers = {"User-Agent": USER_AGENT, "Accept": "text/html"}

    async with httpx.AsyncClient(
        timeout=8.0, follow_redirects=True, headers=headers
    ) as client:

        async def fetch_for_index(idx: int) -> None:
            async with sem:
                thumb = await fetch_og_image(results[idx]["url"], client)
                if thumb:
                    results[idx]["thumbnail_url"] = normalize_thumbnail_url(thumb)

        tasks = [asyncio.create_task(fetch_for_index(i)) for i in pending]
        _, pending_tasks = await asyncio.wait(tasks, timeout=overall_timeout)
        for task in pending_tasks:
            task.cancel()
        if pending_tasks:
            await asyncio.gather(*pending_tasks, return_exceptions=True)

    return results
