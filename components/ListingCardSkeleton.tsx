export function ListingCardSkeleton() {
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="aspect-[4/3] w-full animate-pulse bg-slate-200" />
      <div className="p-3">
        <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-5 w-1/4 animate-pulse rounded bg-slate-200" />
        <div className="mt-1 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
      </div>
    </article>
  );
}
