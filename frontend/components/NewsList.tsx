"use client";

import { useMemo } from "react";
import type { Article } from "@/lib/api";
import { assignPlaceholdersForPage } from "@/lib/article-placeholder";
import { NewsCard } from "./NewsCard";

export function NewsList({
  articles,
  searchKeyword,
}: {
  articles: Article[];
  searchKeyword?: string | null;
}) {
  const placeholderByUrl = useMemo(
    () => assignPlaceholdersForPage(articles, searchKeyword),
    [articles, searchKeyword]
  );

  if (!articles.length) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-[rgb(var(--muted))] dark:border-slate-600">
        No articles found for this keyword.
      </p>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {articles.map((a, i) => (
        <NewsCard
          key={a.id ?? `${a.url}-${i}`}
          article={a}
          placeholderSrc={placeholderByUrl.get(a.url)}
        />
      ))}
    </div>
  );
}
