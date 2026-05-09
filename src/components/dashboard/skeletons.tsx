import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-md bg-muted/60",
        "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer-fast_1.6s_ease-in-out_infinite]",
        "before:bg-gradient-to-r before:from-transparent before:via-foreground/[0.07] before:to-transparent",
        className,
      )}
    />
  );
}

export function PageSkeleton({
  kpis = 4,
  charts = 2,
  rows = 6,
}: {
  kpis?: number;
  charts?: number;
  rows?: number;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 pb-2">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-7 w-72" />
        <Skeleton className="h-3 w-96" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: kpis }).map((_, i) => (
          <div
            key={i}
            className="flex animate-fade-in-up flex-col gap-3 rounded-2xl border border-border/70 bg-card p-5"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>

      <div
        className={cn(
          "grid grid-cols-1 gap-4",
          charts > 1 ? "xl:grid-cols-3" : "",
        )}
      >
        {Array.from({ length: charts }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "flex animate-fade-in-up flex-col gap-3 rounded-2xl border border-border/70 bg-card p-5",
              i === 0 && charts > 1 ? "xl:col-span-2" : "",
            )}
            style={{ animationDelay: `${(kpis + i) * 50}ms` }}
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-[220px] w-full" />
          </div>
        ))}
      </div>

      <div
        className="overflow-hidden rounded-2xl border border-border/70 bg-card animate-fade-in-up"
        style={{ animationDelay: `${(kpis + charts) * 50}ms` }}
      >
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
        <div className="divide-y divide-border/40">
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3"
            >
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className={cn("h-3", i % 2 ? "w-1/3" : "w-2/5")} />
                <Skeleton className={cn("h-2.5", i % 2 ? "w-1/2" : "w-3/5")} />
              </div>
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
