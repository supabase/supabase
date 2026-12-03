const SKELETON_BAR_HEIGHTS = Array.from(
  { length: 31 },
  (_, idx) => 20 + ((idx * 37) % 60) + idx * 0.6
)

/** Loading state of a line item's breakdown: a message and placeholder bars. */
export const BreakdownSkeleton = ({ message }: { message: string }) => (
  <div className="flex flex-col gap-3 rounded-md border p-4" aria-busy="true">
    <p className="text-sm text-foreground-light">{message}</p>
    <div className="flex h-36 items-end gap-1" aria-hidden="true">
      {SKELETON_BAR_HEIGHTS.map((height, idx) => (
        <div
          key={idx}
          className="flex-1 animate-pulse rounded-sm bg-surface-300"
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  </div>
)
