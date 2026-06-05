from datetime import datetime, timezone
from typing import Any

import httpx

from og_image import normalize_thumbnail_url

GDELT_DOC_URL = "https://api.gdeltproject.org/api/v2/doc/doc"


def _parse_gdelt_date(value: str | None) -> datetime | None:
    if not value:
        return None
    for fmt in ("%Y%m%dT%H%M%SZ", "%Y-%m-%dT%H:%M:%SZ", "%Y%m%d"):
        try:
            dt = datetime.strptime(value, fmt)
            return dt.replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    return None


def _normalize_article(raw: dict[str, Any]) -> dict[str, Any]:
    title = raw.get("title") or "Untitled"
    url = raw.get("url") or raw.get("documenturl") or ""
    source = (
        raw.get("sourcecountry")
        or raw.get("domain")
        or raw.get("sourceCollectionIdentifier")
        or "Unknown"
    )
    summary = raw.get("snippet") or None
    published = _parse_gdelt_date(
        raw.get("seendate") or raw.get("date") or raw.get("published")
    )
    thumbnail_url = normalize_thumbnail_url(raw.get("socialimage"))

    return {
        "title": str(title)[:512],
        "source": str(source)[:255],
        "url": str(url)[:1024],
        "summary": str(summary)[:2000] if summary else None,
        "published_at": published,
        "thumbnail_url": thumbnail_url,
    }


async def fetch_gdelt_articles(
    keyword: str, max_records: int = 50
) -> list[dict[str, Any]]:
    params = {
        "query": keyword.strip(),
        "mode": "ArtList",
        "format": "json",
        "timespan": "7d",
        "maxrecords": str(min(max(max_records, 1), 250)),
        "sort": "datedesc",
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.get(GDELT_DOC_URL, params=params)
        resp.raise_for_status()
        data = resp.json()

    articles = data.get("articles") or data.get("artList") or []
    if not isinstance(articles, list):
        return []

    normalized = [_normalize_article(a) for a in articles if isinstance(a, dict)]
    return [a for a in normalized if a.get("url")]
