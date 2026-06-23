export type MarketPulseDirection = "up" | "down" | "flat";

export type MarketPulseTrend = MarketPulseDirection;

export type MarketApiQuote = {
  symbol: string;
  price: number;
  changePercent: number;
  trend: MarketPulseTrend;
  sparkline: number[];
};

export type MarketQuoteResponse = MarketApiQuote & {
  icon: string;
  searchKeyword: string;
};

export function formatMarketPulseUpdatedAt(date: Date): string {
  const parts = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).formatToParts(date);

  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  const timeZone =
    parts.find((part) => part.type === "timeZoneName")?.value ?? "Local";

  return `${hour}:${minute} ${timeZone}`;
}

export function getMarketPulseValueClass(
  trend: MarketPulseDirection,
): string {
  if (trend === "up") return "market-pulse-value-up";
  if (trend === "down") return "market-pulse-value-down";
  return "market-pulse-value-flat";
}

export function formatMarketPrice(symbol: string, price: number): string {
  const fractionDigits =
    symbol === "Bitcoin" || symbol === "Gold" ? 2 : 2;

  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(price);
}

export function formatMarketChangePercent(changePercent: number): string {
  const sign = changePercent > 0 ? "+" : changePercent < 0 ? "" : "";
  return `${sign}${changePercent.toFixed(2)}%`;
}

export function getSparklineTone(
  trend: MarketPulseDirection,
  sparkline: number[],
): MarketPulseDirection {
  if (sparkline.length >= 2) {
    const first = sparkline[0];
    const last = sparkline[sparkline.length - 1];
    if (last > first) return "up";
    if (last < first) return "down";
  }

  return trend;
}
