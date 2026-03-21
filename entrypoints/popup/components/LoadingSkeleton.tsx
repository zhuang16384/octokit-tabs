export function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-1 px-4 py-2">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-3 border-b border-zinc-50 dark:border-zinc-800/50 last:border-none animate-pulse">
          <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex-shrink-0" />
          <div className="flex-grow space-y-2">
            <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded w-3/4" />
            <div className="h-2 bg-zinc-50 dark:bg-zinc-800/50 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
