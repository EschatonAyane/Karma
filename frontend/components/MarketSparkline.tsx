type MarketSparklineTone = "up" | "down" | "flat";

type Props = {
  values: number[];
  tone?: MarketSparklineTone;
  width?: number;
  height?: number;
  className?: string;
};

function buildSparklinePath(
  values: number[],
  width: number,
  height: number,
): string {
  if (values.length < 2) return "";

  const padding = 1.5;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = innerWidth / (values.length - 1);

  return values
    .map((value, index) => {
      const x = padding + index * stepX;
      const y = padding + innerHeight * (1 - (value - min) / range);
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function toneStroke(tone: MarketSparklineTone): string {
  if (tone === "up") return "#4ADE80";
  if (tone === "down") return "#F87171";
  return "#94A3B8";
}

export function MarketSparkline({
  values,
  tone = "flat",
  width = 64,
  height = 22,
  className = "",
}: Props) {
  const path = buildSparklinePath(values, width, height);

  if (!path) return null;

  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
    >
      <path
        d={path}
        fill="none"
        stroke={toneStroke(tone)}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
