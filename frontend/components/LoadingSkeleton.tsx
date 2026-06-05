export function NewsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-xl border border-slate-200/60 bg-surface-elevated dark:border-slate-700/60"
        >
          <div className="aspect-[16/9] w-full bg-slate-200 dark:bg-slate-700" />
          <div className="p-5">
            <div className="mb-3 h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="mb-2 h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-700" />
            <div className="mt-2 h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>
      ))}
    </div>
  );
}
