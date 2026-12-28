export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="motion-safe:animate-pulse">
      <div className="aspect-[3/4] rounded-2xl bg-stone-100" />
      <div className="mt-3 space-y-2 px-1">
        <div className="h-3 w-1/3 rounded bg-stone-100" />
        <div className="h-4 w-4/5 rounded bg-stone-100" />
        <div className="h-4 w-1/2 rounded bg-stone-100" />
      </div>
    </div>
  );
}

export function ProductRowSkeleton() {
  return (
    <section className="py-10" role="status" aria-label="Loading pieces">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 h-9 w-48 rounded bg-stone-100 motion-safe:animate-pulse" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="w-[200px] shrink-0 sm:w-[240px]">
              <ProductCardSkeleton />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductGridSkeleton() {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3"
      role="status"
      aria-label="Loading pieces"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
