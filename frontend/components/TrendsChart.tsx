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
      <p className="text-sm text-[rgb(var(--muted))]">
        Run searches to build trend data.
      </p>
    );
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={trends} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis
            dataKey="keyword"
            angle={-25}
            textAnchor="end"
            interval={0}
            height={60}
            tick={{ fill: "rgb(var(--muted))", fontSize: 11 }}
          />
          <YAxis tick={{ fill: "rgb(var(--muted))", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "rgb(var(--surface-elevated))",
              border: "1px solid rgb(var(--muted) / 0.3)",
            }}
          />
          <Bar dataKey="count" fill="rgb(var(--accent))" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
