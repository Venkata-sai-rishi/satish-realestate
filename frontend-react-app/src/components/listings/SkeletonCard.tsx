// src/components/listings/SkeletonCard.tsx
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-md border border-border overflow-hidden animate-pulse">
      <div className="h-48 bg-sand-3" />
      <div className="p-4 space-y-3">
        <div className="h-6 bg-sand-3 rounded w-2/3" />
        <div className="h-4 bg-sand-3 rounded w-full" />
        <div className="h-4 bg-sand-3 rounded w-4/5" />
        <div className="flex gap-3 pt-2">
          <div className="h-4 bg-sand-3 rounded w-16" />
          <div className="h-4 bg-sand-3 rounded w-16" />
          <div className="h-4 bg-sand-3 rounded w-20" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );
}
