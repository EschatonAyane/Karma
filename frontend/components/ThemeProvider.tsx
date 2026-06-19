"use client";

import { useEffect } from "react";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dream", "dawn", "dark");
    root.classList.add("night");
  }, []);

  return children;
}
