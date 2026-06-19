"use client";

import type { TrendPoint } from "@/lib/api";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function TrendsChart({ trends }: { trends: TrendPoint[] }) {
  if (!trends.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-soft border border-dashed border-border-subtle bg-surface-muted/40 px-4 text-center text-sm text-muted">
        Run searches to build trend data.
      </div>
    );
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={trends} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgb(var(--chart-grid))"
            opacity={0.5}
          />
          <XAxis
            dataKey="keyword"
            angle={-25}
            textAnchor="end"
            interval={0}
            height={60}
            tick={{ fill: "rgb(var(--muted))", fontSize: 11, fontWeight: 500 }}
            axisLine={{ stroke: "rgb(var(--border-subtle))" }}
            tickLine={{ stroke: "rgb(var(--border-subtle))" }}
          />
          <YAxis
            tick={{ fill: "rgb(var(--muted))", fontSize: 11, fontWeight: 500 }}
            axisLine={{ stroke: "rgb(var(--border-subtle))" }}
            tickLine={{ stroke: "rgb(var(--border-subtle))" }}
          />
          <Tooltip
            contentStyle={{
              background: "rgb(var(--surface-elevated))",
              border: "1px solid rgb(var(--border))",
              borderRadius: "1rem",
              boxShadow: "0 8px 32px rgb(var(--accent) / 0.1)",
              fontSize: "13px",
              fontWeight: 500,
              color: "rgb(var(--foreground))",
            }}
            cursor={{ fill: "rgb(var(--accent-muted) / 0.4)" }}
          />
          <Bar
            dataKey="count"
            fill="rgb(var(--chart-bar))"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
