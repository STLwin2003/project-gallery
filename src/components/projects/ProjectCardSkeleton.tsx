export function ProjectCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#101715]">
      <div className="aspect-[16/10] w-full animate-pulse bg-zinc-200 dark:bg-zinc-800" />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="h-5 w-20 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-10 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-2 h-4 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
        <div className="mt-1.5 h-4 w-2/3 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
        <div className="mt-4 flex gap-1.5">
          <div className="h-5 w-14 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
          <div className="h-5 w-16 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
        </div>
      </div>
    </div>
  );
}
