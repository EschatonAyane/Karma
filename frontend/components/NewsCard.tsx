"use client";

import { useEffect, useState } from "react";
import type { Article } from "@/lib/api";
import { getPlaceholderSrc } from "@/lib/article-placeholder";

function formatTime(iso: string | null) {
  if (!iso) return "Unknown time";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function NewsCard({
  article,
  placeholderSrc,
}: {
  article: Article;
  placeholderSrc?: string;
}) {
  const fallbackPlaceholder =
    placeholderSrc ??
    getPlaceholderSrc(null, article.title, article.source);

  const realImage = article.image?.trim() || null;

  const [imgSrc, setImgSrc] = useState(() => realImage ?? fallbackPlaceholder);
  const [isPlaceholder, setIsPlaceholder] = useState(() => !realImage);

  useEffect(() => {
    const nextReal = article.image?.trim() || null;
    if (nextReal) {
      setImgSrc(nextReal);
      setIsPlaceholder(false);
    } else {
      setImgSrc(fallbackPlaceholder);
      setIsPlaceholder(true);
    }
  }, [article.url, article.image, fallbackPlaceholder]);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200/70 bg-surface-elevated shadow-sm transition hover:shadow-md dark:border-slate-700/70">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-900/50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => {
            if (!isPlaceholder) {
              setImgSrc(fallbackPlaceholder);
              setIsPlaceholder(true);
            }
          }}
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-2 line-clamp-2 text-lg font-semibold">
          {article.title}
        </h3>
        <p className="mb-1 text-sm text-[rgb(var(--muted))]">
          {article.source} · {formatTime(article.published_at)}
        </p>
        {article.summary && (
          <p className="mb-4 line-clamp-3 flex-1 text-sm text-[rgb(var(--muted))]">
            {article.summary}
          </p>
        )}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto text-sm font-medium text-accent hover:underline"
        >
          Read article →
        </a>
      </div>
    </article>
  );
}
