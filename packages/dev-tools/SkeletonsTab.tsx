'use client'

import {
  Button,
  cn,
  DEFAULT_SKELETON_VARIANT,
  setSkeletonVariant,
  Skeleton,
  SKELETON_VARIANTS,
  useSkeletonVariant,
} from 'ui'

const PREVIEW_ROWS = ['w-3/4', 'w-1/2', 'w-2/3']

/**
 * Switches every `Skeleton` and `ShimmeringLoader` in the app between the experimental skeleton
 * variants, live. The choice is kept in local storage and shared across tabs.
 */
export function SkeletonsTab() {
  const variant = useSkeletonVariant()

  return (
    <div className="flex-1 min-h-0 overflow-hidden flex">
      <div className="w-72 border-r shrink-0 flex flex-col min-h-0">
        <nav aria-label="Skeleton variants" className="flex flex-col p-3 gap-0.5 overflow-y-auto">
          {SKELETON_VARIANTS.map(({ id, label, description }) => (
            <button
              key={id}
              type="button"
              aria-pressed={variant === id}
              onClick={() => setSkeletonVariant(id)}
              className={cn(
                'flex flex-col gap-0.5 px-3 py-2 rounded-sm text-left',
                variant === id
                  ? 'bg-surface-300 text-foreground'
                  : 'text-foreground-light hover:bg-surface-200'
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wide">{label}</span>
                {id === DEFAULT_SKELETON_VARIANT && (
                  <span className="text-xs text-foreground-lighter">Default</span>
                )}
              </span>
              <span className="text-xs text-foreground-lighter">{description}</span>
            </button>
          ))}
        </nav>
        {variant !== DEFAULT_SKELETON_VARIANT && (
          <div className="mt-auto p-2 border-t">
            <Button
              variant="outline"
              size="tiny"
              block
              onClick={() => setSkeletonVariant(DEFAULT_SKELETON_VARIANT)}
            >
              Reset to default
            </Button>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-6">
        <p className="text-xs text-foreground-lighter mb-4">
          Every skeleton and shimmering loader in the app switches as you pick a variant.
        </p>
        <div className="flex flex-col gap-6 max-w-xl">
          <div className="flex flex-col gap-3 rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="flex flex-col divide-y rounded-lg border">
            {PREVIEW_ROWS.map((width) => (
              <div key={width} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="size-6 shrink-0 rounded-md" />
                <Skeleton className={cn('h-3', width)} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
