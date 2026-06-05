from contextlib import asynccontextmanager
from datetime import datetime
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from database import get_db, init_db
from gdelt import fetch_gdelt_articles
from models import Article, SearchHistory
from og_image import resolve_thumbnails

ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]


class ArticleOut(BaseModel):
    id: int | None = None
    title: str
    source: str
    url: str
    summary: str | None = None
    thumbnail_url: str | None = None
    published_at: datetime | None = None

    class Config:
        from_attributes = True


class SearchResponse(BaseModel):
    keyword: str
    count: int
    articles: list[ArticleOut]


class HistoryItem(BaseModel):
    id: int
    keyword: str
    searched_at: datetime
    article_count: int


class TrendPoint(BaseModel):
    keyword: str
    count: int


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="NewsPulse API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/search", response_model=SearchResponse)
async def search(
    keyword: str = Query(..., min_length=1, max_length=255),
    db: Session = Depends(get_db),
):
    kw = keyword.strip()
    if not kw:
        raise HTTPException(status_code=400, detail="Keyword is required")

    try:
        raw_articles = await fetch_gdelt_articles(kw)
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"GDELT request failed: {e}",
        ) from e

    try:
        raw_articles = await resolve_thumbnails(raw_articles)
    except Exception:
        pass

    history = SearchHistory(keyword=kw)
    db.add(history)
    db.flush()

    stored: list[Article] = []
    for item in raw_articles:
        art = Article(
            search_id=history.id,
            title=item["title"],
            source=item["source"],
            url=item["url"],
            summary=item.get("summary"),
            thumbnail_url=item.get("thumbnail_url"),
            published_at=item.get("published_at"),
        )
        db.add(art)
        stored.append(art)

    db.commit()
    for art in stored:
        db.refresh(art)

    return SearchResponse(
        keyword=kw,
        count=len(stored),
        articles=[
            ArticleOut(
                id=a.id,
                title=a.title,
                source=a.source,
                url=a.url,
                summary=a.summary,
                thumbnail_url=a.thumbnail_url,
                published_at=a.published_at,
            )
            for a in stored
        ],
    )


@app.get("/history")
async def history(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    rows = (
        db.execute(
            select(SearchHistory)
            .order_by(desc(SearchHistory.searched_at))
            .limit(limit)
        )
        .scalars()
        .all()
    )

    result: list[HistoryItem] = []
    for row in rows:
        count = (
            db.scalar(
                select(func.count(Article.id)).where(Article.search_id == row.id)
            )
            or 0
        )
        result.append(
            HistoryItem(
                id=row.id,
                keyword=row.keyword,
                searched_at=row.searched_at,
                article_count=count,
            )
        )
    return {"items": result}


@app.get("/history/{search_id}/articles", response_model=list[ArticleOut])
async def history_articles(search_id: int, db: Session = Depends(get_db)):
    row = db.get(SearchHistory, search_id)
    if not row:
        raise HTTPException(status_code=404, detail="Search not found")
    articles = db.scalars(
        select(Article)
        .where(Article.search_id == search_id)
        .order_by(desc(Article.published_at))
    ).all()
    return [ArticleOut.model_validate(a) for a in articles]


@app.get("/trends")
async def trends(db: Session = Depends(get_db)) -> dict[str, Any]:
    rows = db.execute(
        select(SearchHistory.keyword, func.count(Article.id))
        .join(Article, Article.search_id == SearchHistory.id)
        .group_by(SearchHistory.keyword)
        .order_by(desc(func.count(Article.id)))
        .limit(20)
    ).all()

    points = [TrendPoint(keyword=r[0], count=int(r[1])) for r in rows]
    return {"trends": points}
