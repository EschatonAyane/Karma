export function NewsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:gap-7 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="card-panel overflow-hidden rounded-soft border border-border-subtle/50 shadow-card"
        >
          <div className="aspect-[16/9] w-full animate-shimmer bg-gradient-to-r from-accent-muted/20 via-[rgb(255,183,213)]/15 to-accent-muted/20 bg-[length:200%_100%]" />
          <div className="space-y-3 p-6 sm:p-7">
            <div className="h-5 w-3/4 rounded-lg bg-accent-muted/30" />
            <div className="h-3.5 w-1/3 rounded-lg bg-accent-muted/25" />
            <div className="h-3.5 w-full rounded-lg bg-accent-muted/20" />
            <div className="h-3.5 w-5/6 rounded-lg bg-accent-muted/20" />
          </div>
        </div>
      ))}
    </div>
  );
}
