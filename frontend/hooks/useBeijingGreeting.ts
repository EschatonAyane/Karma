"use client";

import { useEffect, useState } from "react";
import { getBeijingTimeSnapshot } from "@/lib/beijing-greeting";

export function useBeijingGreeting() {
  const [snapshot, setSnapshot] = useState(getBeijingTimeSnapshot);

  useEffect(() => {
    function refresh() {
      setSnapshot(getBeijingTimeSnapshot());
    }

    refresh();
    const interval = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return snapshot;
}
