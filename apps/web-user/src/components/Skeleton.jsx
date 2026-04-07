/**
 * Skeleton loaders using Tailwind shimmer animation.
 * SkeletonCard  — for profile/dashboard cards
 * SkeletonTable — for data tables
 */

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl shadow-card p-6 mb-5">
      <div className="shimmer h-5 w-3/5 rounded-lg mb-4" />
      <div className="shimmer h-10 w-2/5 rounded-lg mb-4" />
      <div className="shimmer h-4 w-4/5 rounded mb-2" />
      <div className="shimmer h-4 w-3/5 rounded mb-2" />
      <div className="shimmer h-4 w-11/12 rounded" />
    </div>
  );
}

/**
 * Generates a pseudo-random skeleton bar width (60%–100%) based on row/col indices
 * to create a natural-looking staggered shimmer effect.
 */
const skeletonWidth = (r, c, cols) => `${60 + ((r * cols + c) * 17) % 40}%`;

export function SkeletonTable({ rows = 5, cols = 6 }) {
  return (
    <div className="bg-white rounded-xl shadow-card overflow-hidden">
      {/* fake header */}
      <div
        className="grid gap-4 px-4 py-3 bg-mil-800"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-3.5 shimmer rounded opacity-40" />
        ))}
      </div>
      {/* fake rows */}
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="grid gap-4 px-4 py-3 border-b border-stone-100"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-3.5 shimmer rounded" style={{ width: skeletonWidth(r, c, cols) }} />
          ))}
        </div>
      ))}
    </div>
  );
}
