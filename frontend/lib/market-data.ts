import { fetchWithRetry } from "@/lib/fetch-with-retry";

export type MarketTrend = "up" | "down" | "flat";

export type MarketInstrument = {
  symbol: string;
  yahooSymbol: string;
  icon: string;
  searchKeyword: string;
};

export type MarketQuote = {
  symbol: string;
  price: number;
  changePercent: number;
  trend: MarketTrend;
  sparkline: number[];
};

export const MARKET_INSTRUMENTS: MarketInstrument[] = [
  {
    symbol: "NASDAQ",
    yahooSymbol: "^IXIC",
    icon: "📈",
    searchKeyword: "NASDAQ",
  },
  {
    symbol: "S&P 500",
    yahooSymbol: "^GSPC",
    icon: "🇺🇸",
    searchKeyword: "S&P 500",
  },
  {
    symbol: "Bitcoin",
    yahooSymbol: "BTC-USD",
    icon: "₿",
    searchKeyword: "Bitcoin",
  },
  {
    symbol: "Gold",
    yahooSymbol: "GC=F",
    icon: "🪙",
    searchKeyword: "Gold",
  },
  {
    symbol: "上证指数",
    yahooSymbol: "000001.SS",
    icon: "🇨🇳",
    searchKeyword: "上证指数",
  },
];

const YAHOO_CHART_URL = "https://query1.finance.yahoo.com/v8/finance/chart";
const MARKET_FETCH_TIMEOUT_MS = 10_000;
const YAHOO_HEADERS = {
  Accept: "application/json",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
};

type YahooChartMeta = {
  regularMarketPrice?: number;
  regularMarketPreviousClose?: number;
  regularMarketChangePercent?: number;
  chartPreviousClose?: number;
  previousClose?: number;
};

type YahooChartResult = {
  meta?: YahooChartMeta;
  indicators?: {
    quote?: Array<{
      close?: Array<number | null>;
    }>;
  };
};

type YahooChartResponse = {
  chart?: {
    result?: YahooChartResult[];
    error?: {
      description?: string;
    };
  };
};

function resolveTrend(changePercent: number): MarketTrend {
  if (changePercent > 0) return "up";
  if (changePercent < 0) return "down";
  return "flat";
}

function buildSparklineChartUrl(symbol: string): string {
  const params = new URLSearchParams({
    range: "7d",
    interval: "1d",
  });
  return `${YAHOO_CHART_URL}/${encodeURIComponent(symbol)}?${params.toString()}`;
}

function buildDailyQuoteChartUrl(symbol: string): string {
  const params = new URLSearchParams({
    range: "1d",
    interval: "1d",
  });
  return `${YAHOO_CHART_URL}/${encodeURIComponent(symbol)}?${params.toString()}`;
}

function extractSparkline(result: YahooChartResult): number[] {
  const closes = result.indicators?.quote?.[0]?.close ?? [];
  return closes.filter(
    (value): value is number =>
      typeof value === "number" && Number.isFinite(value),
  );
}

function resolvePreviousClose(
  meta: YahooChartMeta,
  sparkline: number[],
): number | null {
  if (
    typeof meta.regularMarketPreviousClose === "number" &&
    Number.isFinite(meta.regularMarketPreviousClose)
  ) {
    return meta.regularMarketPreviousClose;
  }

  if (sparkline.length >= 2) {
    return sparkline[sparkline.length - 2];
  }

  if (typeof meta.chartPreviousClose === "number" && Number.isFinite(meta.chartPreviousClose)) {
    return meta.chartPreviousClose;
  }

  if (typeof meta.previousClose === "number" && Number.isFinite(meta.previousClose)) {
    return meta.previousClose;
  }

  return null;
}

function computeDailyChangePercent(
  meta: YahooChartMeta,
  sparkline: number[],
): { price: number; changePercent: number } | null {
  const price = meta.regularMarketPrice;
  if (typeof price !== "number" || !Number.isFinite(price)) {
    return null;
  }

  if (
    typeof meta.regularMarketChangePercent === "number" &&
    Number.isFinite(meta.regularMarketChangePercent)
  ) {
    return { price, changePercent: meta.regularMarketChangePercent };
  }

  const previousClose = resolvePreviousClose(meta, sparkline);
  if (
    previousClose === null ||
    !Number.isFinite(previousClose) ||
    previousClose === 0
  ) {
    return null;
  }

  const changePercent = ((price - previousClose) / previousClose) * 100;
  if (!Number.isFinite(changePercent)) {
    return null;
  }

  return { price, changePercent };
}

async function fetchYahooChart(
  url: string,
  source: string,
): Promise<YahooChartResult | null> {
  const { response, error } = await fetchWithRetry(url, {
    source,
    timeoutMs: MARKET_FETCH_TIMEOUT_MS,
    init: { headers: YAHOO_HEADERS },
  });

  if (!response || error) {
    return null;
  }

  const payload = (await response.json()) as YahooChartResponse;
  return payload.chart?.result?.[0] ?? null;
}

async function fetchYahooQuote(
  symbol: string,
): Promise<{ price: number; changePercent: number; sparkline: number[] } | null> {
  const [sparklineResult, dailyResult] = await Promise.all([
    fetchYahooChart(buildSparklineChartUrl(symbol), "yahoo-finance-chart-7d"),
    fetchYahooChart(buildDailyQuoteChartUrl(symbol), "yahoo-finance-chart-1d"),
  ]);

  if (!dailyResult?.meta) {
    console.warn("[market-data] daily quote missing meta", { symbol });
    return null;
  }

  const sparkline = sparklineResult ? extractSparkline(sparklineResult) : [];
  const quote = computeDailyChangePercent(dailyResult.meta, sparkline);

  if (!quote) {
    return null;
  }

  return {
    ...quote,
    sparkline,
  };
}

export async function fetchMarketQuotes(): Promise<MarketQuote[]> {
  const results = await Promise.all(
    MARKET_INSTRUMENTS.map(async (instrument) => {
      const data = await fetchYahooQuote(instrument.yahooSymbol);
      if (!data) return null;

      return {
        symbol: instrument.symbol,
        price: data.price,
        changePercent: data.changePercent,
        trend: resolveTrend(data.changePercent),
        sparkline: data.sparkline,
      };
    }),
  );

  const quotes = results.filter((quote): quote is MarketQuote => quote !== null);

  if (quotes.length === 0) {
    throw new Error("No market quotes returned from Yahoo Finance");
  }

  return quotes;
}

export function enrichMarketQuotes(
  quotes: MarketQuote[],
): Array<
  MarketQuote & Pick<MarketInstrument, "icon" | "searchKeyword">
> {
  return MARKET_INSTRUMENTS
    .map((instrument) => {
      const quote = quotes.find((item) => item.symbol === instrument.symbol);
      if (!quote) return null;

      return {
        ...quote,
        icon: instrument.icon,
        searchKeyword: instrument.searchKeyword,
      };
    })
    .filter(
      (
        quote,
      ): quote is MarketQuote &
        Pick<MarketInstrument, "icon" | "searchKeyword"> => quote !== null,
    );
}
