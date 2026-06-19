"use client";

import { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/format-datetime";
import type { Article } from "@/lib/api";
import { getPlaceholderSrc } from "@/lib/article-placeholder";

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
    <article className="card-panel card-panel-hover group flex flex-col overflow-hidden">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-muted/30">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt=""
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          loading="lazy"
          onError={() => {
            if (!isPlaceholder) {
              setImgSrc(fallbackPlaceholder);
              setIsPlaceholder(true);
            }
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgb(31,47,104)]/45 via-transparent to-[rgb(255,183,213)]/8 opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="mb-3 line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-foreground transition-colors duration-300 group-hover:text-accent">
          {article.title}
        </h3>
        <p className="mb-2 text-sm font-medium text-muted">
          {article.source} · {formatDateTime(article.published_at)}
        </p>
        {article.summary && (
          <p className="mb-5 line-clamp-3 flex-1 text-sm leading-relaxed text-foreground-secondary">
            {article.summary}
          </p>
        )}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-all duration-300 hover:gap-2.5"
        >
          Read article
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
            →
          </span>
        </a>
      </div>
    </article>
  );
}
