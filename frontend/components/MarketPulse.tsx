"use client";

import { forwardRef, useCallback, useEffect, useState } from "react";
import { MarketSparkline } from "@/components/MarketSparkline";
import {
  formatMarketChangePercent,
  formatMarketPrice,
  formatMarketPulseUpdatedAt,
  getMarketPulseValueClass,
  getSparklineTone,
  type MarketQuoteResponse,
} from "@/lib/market-pulse";

const REFRESH_INTERVAL_MS = 60_000;
const MARKET_ROW_COUNT = 5;

type Props = {
  onSelect?: (keyword: string) => void;
};

function MarketPulseRowSkeleton() {
  return (
    <li>
      <div className="market-pulse-row animate-pulse" aria-hidden>
        <div className="market-pulse-label">
          <div className="market-icon bg-accent-muted/25" />
          <div className="market-pulse-meta">
            <span className="h-4 w-24 rounded-md bg-accent-muted/30" />
            <span className="h-3.5 w-20 rounded-md bg-accent-muted/20" />
            <span className="h-4 w-16 rounded-md bg-accent-muted/25" />
          </div>
        </div>
        <span className="market-pulse-sparkline h-[22px] w-16 rounded-md bg-accent-muted/20" />
      </div>
    </li>
  );
}

export const MarketPulse = forwardRef<HTMLElement, Props>(function MarketPulse(
  { onSelect },
  ref,
) {
  const [quotes, setQuotes] = useState<MarketQuoteResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState(() =>
    formatMarketPulseUpdatedAt(new Date()),
  );

  const fetchMarketData = useCallback(async (isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    }

    try {
      const response = await fetch("/api/market", { cache: "no-store" });
      const payload = (await response.json()) as
        | MarketQuoteResponse[]
        | { error?: string };

      if (!response.ok || !Array.isArray(payload)) {
        const message =
          !Array.isArray(payload) && payload.error
            ? payload.error
            : "Unable to load market data";
        throw new Error(message);
      }

      if (payload.length === 0) {
        throw new Error("Unable to load market data");
      }

      setQuotes(payload);
      setError(null);
      setUpdatedAt(formatMarketPulseUpdatedAt(new Date()));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load market data",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMarketData(true);
    const intervalId = window.setInterval(() => {
      void fetchMarketData(false);
    }, REFRESH_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [fetchMarketData]);

  return (
    <section
      ref={ref}
      className="market-pulse card-panel card-panel-hover flex flex-col p-6 sm:p-7"
      aria-label="Market pulse"
    >
      <header className="mb-5 shrink-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="section-title flex items-center gap-2">
              <span aria-hidden>📈</span>
              <span>Market Pulse</span>
            </h2>
            <p className="section-subtitle mt-1">Live market snapshot</p>
          </div>
        </div>
        <p className="market-pulse-updated mt-4 text-xs font-medium tracking-wide text-muted">
          Last updated: {updatedAt}
        </p>
      </header>

      {loading && (
        <div className="market-pulse-state shrink-0">
          <p className="market-pulse-state-text">Loading live market data...</p>
          <ul className="market-pulse-list flex flex-col gap-2.5">
            {Array.from({ length: MARKET_ROW_COUNT }).map((_, index) => (
              <MarketPulseRowSkeleton key={index} />
            ))}
          </ul>
        </div>
      )}

      {!loading && error && (
        <div className="market-pulse-state flex shrink-0 flex-col items-center justify-center gap-4 py-8 text-center">
          <p className="market-pulse-state-text">{error}</p>
          <button
            type="button"
            className="btn-ghost rounded-pill px-5 py-2.5 text-sm font-semibold"
            onClick={() => void fetchMarketData(true)}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <ul className="market-pulse-list flex shrink-0 flex-col gap-2.5">
          {quotes.map((quote) => {
            const sparklineTone = getSparklineTone(quote.trend, quote.sparkline);
            const valueClass = getMarketPulseValueClass(quote.trend);

            return (
              <li key={quote.symbol}>
                <button
                  type="button"
                  className="market-pulse-row market-pulse-row-button"
                  onClick={() => onSelect?.(quote.searchKeyword)}
                >
                  <div className="market-pulse-label">
                    <div className="market-icon" aria-hidden>
                      {quote.icon}
                    </div>
                    <div className="market-pulse-meta">
                      <span className="market-pulse-symbol">{quote.symbol}</span>
                      <span className="market-pulse-price">
                        {formatMarketPrice(quote.symbol, quote.price)}
                      </span>
                      <span className={valueClass}>
                        {formatMarketChangePercent(quote.changePercent)}
                      </span>
                    </div>
                  </div>
                  {quote.sparkline.length >= 2 ? (
                    <MarketSparkline
                      values={quote.sparkline}
                      tone={sparklineTone}
                      className="market-pulse-sparkline"
                    />
                  ) : (
                    <span className="market-pulse-sparkline" aria-hidden />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="market-pulse-footer mt-5 shrink-0 text-center text-xs">
        Market data delayed by exchange rules.
      </p>
    </section>
  );
});
