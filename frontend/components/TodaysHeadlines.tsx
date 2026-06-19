"use client";

import { useMemo } from "react";
import type { Headline } from "@/lib/headlines";
import { formatDateTime } from "@/lib/format-datetime";
import { getPlaceholderSrc } from "@/lib/article-placeholder";

const HOMEPAGE_HEADLINE_COUNT = 5;

type Props = {
  headlines: Headline[];
  loading?: boolean;
  onSelect: (keyword: string) => void;
};

function sortHeadlinesByDate(items: Headline[]): Headline[] {
  return [...items].sort((a, b) => {
    const timeA = Date.parse(a.publishedAt || "");
    const timeB = Date.parse(b.publishedAt || "");
    const validA = Number.isFinite(timeA) ? timeA : 0;
    const validB = Number.isFinite(timeB) ? timeB : 0;
    return validB - validA;
  });
}

const headlineCardClass =
  "group relative flex w-full flex-1 min-h-[3rem] items-stretch gap-2.5 rounded-[14px] border border-[rgb(var(--glass-border)/0.06)] bg-[rgb(var(--glass-bg)/0.13)] p-2.5 text-left backdrop-blur-[18px] backdrop-saturate-[165%] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[rgb(var(--pink-light)/0.25)] hover:shadow-[0_6px_18px_rgb(0_0_0/0.22),0_0_10px_rgb(var(--pink)/0.15)]";

const headlineThumbClass =
  "h-12 w-[4.5rem] shrink-0 rounded-[11px] object-cover border border-[rgb(var(--glass-border)/0.07)]";

function HeadlineSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={`${headlineCardClass} animate-pulse`}>
      <div className={`${headlineThumbClass} bg-accent-muted/25`} />
      <div className="flex flex-1 flex-col gap-1.5 py-0.5">
        <div className="h-3.5 w-4/5 rounded-md bg-accent-muted/30" />
        <div className="h-2.5 w-28 rounded-md bg-accent-muted/20" />
      </div>
    </div>
    </div>
  );
}

function HeadlineItem({
  headline,
  index,
  onSelect,
}: {
  headline: Headline;
  index: number;
  onSelect: (keyword: string) => void;
}) {
  const thumbSrc = getPlaceholderSrc(
    headline.searchKeyword,
    headline.title,
    headline.source,
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <button
        type="button"
        onClick={() => onSelect(headline.searchKeyword || headline.title)}
        className={headlineCardClass}
      >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumbSrc} alt="" className={headlineThumbClass} loading="lazy" />
      <div className="flex min-w-0 flex-1 flex-col justify-center pr-7">
        <p className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight text-foreground transition-colors duration-300 group-hover:text-accent sm:text-base">
          {headline.title}
        </p>
        <p className="mt-1 text-[11px] font-medium text-[rgb(var(--muted)/0.52)]">
          {headline.source} · {formatDateTime(headline.publishedAt)}
        </p>
      </div>
      <span
        className="font-logo absolute bottom-2 right-3 text-xl font-bold leading-none text-[rgb(var(--glass-border)/0.14)]"
        aria-hidden
      >
        {index}
      </span>
    </button>
    </div>
  );
}

export function TodaysHeadlines({ headlines, loading, onSelect }: Props) {
  const visibleHeadlines = useMemo(
    () => sortHeadlinesByDate(headlines).slice(0, HOMEPAGE_HEADLINE_COUNT),
    [headlines],
  );

  return (
    <section
      className="glass-card flex h-full min-h-0 w-full animate-fade-in-up flex-col rounded-soft border border-[rgb(var(--glass-border)/0.08)] bg-[rgb(var(--glass-bg)/0.17)] p-5 shadow-[0_6px_24px_rgb(0_0_0/0.18)] sm:p-6"
      aria-label="Today's headlines"
    >
      <div className="mb-4 flex shrink-0 items-center justify-between gap-3 sm:mb-5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent-muted/50 text-accent-secondary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden
            >
              <path
                fillRule="evenodd"
                d="M2 3.5A1.5 1.5 0 0 1 3.5 2h2.879a1.5 1.5 0 0 1 1.06.44l1.122 1.12A1.5 1.5 0 0 0 9.622 4H16.5A1.5 1.5 0 0 1 18 5.5v8.75a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 14.25V3.5Zm3.25 4.25a.75.75 0 0 0 0 1.5h9.5a.75.75 0 0 0 0-1.5h-9.5Zm0 3a.75.75 0 0 0 0 1.5h6.5a.75.75 0 0 0 0-1.5h-6.5Z"
                clipRule="evenodd"
              />
            </svg>
          </span>
          <h2 className="text-base font-bold tracking-heading text-foreground">
            Today&apos;s Headlines
          </h2>
        </div>
        <span className="text-xs font-medium text-muted">Tap to search</span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2">
        {loading &&
          Array.from({ length: HOMEPAGE_HEADLINE_COUNT }).map((_, index) => (
            <HeadlineSkeleton key={index} />
          ))}

        {!loading &&
          visibleHeadlines.map((headline, index) => (
            <HeadlineItem
              key={headline.id}
              headline={headline}
              index={index + 1}
              onSelect={onSelect}
            />
          ))}
      </div>
    </section>
  );
}
