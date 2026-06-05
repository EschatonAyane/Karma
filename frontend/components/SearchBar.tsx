"use client";

import { FormEvent, useState } from "react";

type Props = {
  onSearch: (keyword: string) => void;
  loading?: boolean;
};

const SUGGESTIONS = ["AI", "NVIDIA", "Apple"];

export function SearchBar({ onSearch, loading }: Props) {
  const [value, setValue] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const kw = value.trim();
    if (kw) onSearch(kw);
  }

  return (
    <div className="space-y-3">
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search keyword (e.g. semiconductor, AI, NVIDIA)"
          className="flex-1 rounded-xl border border-slate-300 bg-surface-elevated px-4 py-3 outline-none ring-accent focus:ring-2 dark:border-slate-600"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="rounded-xl bg-accent px-6 py-3 font-medium text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setValue(s);
              onSearch(s);
            }}
            className="rounded-full border border-slate-300 px-3 py-1 text-sm text-[rgb(var(--muted))] hover:border-accent dark:border-slate-600"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
