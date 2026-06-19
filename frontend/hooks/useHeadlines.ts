"use client";

import { useEffect, useState } from "react";
import type { Headline } from "@/lib/headlines";

const CLIENT_HEADLINES_TIMEOUT_MS = 3_000;

export function useHeadlines() {
  const [headlines, setHeadlines] = useState<Headline[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/headlines", {
          cache: "no-store",
          signal: AbortSignal.timeout(CLIENT_HEADLINES_TIMEOUT_MS),
        });
        if (!response.ok || cancelled) return;

        const data = (await response.json()) as { headlines?: Headline[] };
        if (!cancelled) {
          setHeadlines(data.headlines ?? []);
        }
      } catch {
        if (!cancelled) setHeadlines([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { headlines, loading };
}
