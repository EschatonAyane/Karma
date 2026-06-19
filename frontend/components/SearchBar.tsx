"use client";

import { FormEvent, useState } from "react";
import { SEARCH_SUGGESTIONS } from "@/lib/search-suggestions";

type Props = {
  onSearch: (keyword: string) => void;
  loading?: boolean;
};

export function SearchBar({ onSearch, loading }: Props) {
  const [value, setValue] = useState("");
  const canSearch = Boolean(value.trim());

  function submit(e: FormEvent) {
    e.preventDefault();
    const kw = value.trim();
    if (kw) onSearch(kw);
  }

  function triggerSearch(kw: string) {
    setValue(kw);
    onSearch(kw);
  }

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search keyword (e.g. semiconductor, AI, NVIDIA)"
          className="search-bar-pill"
          aria-busy={loading}
        />
        <button
          type="submit"
          disabled={loading || !canSearch}
          className="search-bar-submit"
          aria-label="Search"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-5 w-5"
            aria-hidden
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </form>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-muted">
          Try
        </span>
        {SEARCH_SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => triggerSearch(s)}
            className="chip"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
