"use client";

type Props = {
  message: string;
  onRetry: () => void;
  retrying?: boolean;
};

export function SearchError({ message, onRetry, retrying }: Props) {
  return (
    <div
      className="mt-6 animate-fade-in rounded-soft border border-red-400/20 bg-red-950/30 px-5 py-4"
      role="alert"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-red-300">Search failed</p>
          <p className="text-sm text-red-300/80">{message}</p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="btn-ghost shrink-0 border-red-400/30 text-red-300 hover:border-red-400/50 hover:bg-red-950/40 hover:text-red-200 disabled:opacity-50"
        >
          {retrying ? "Retrying…" : "Try again"}
        </button>
      </div>
    </div>
  );
}
