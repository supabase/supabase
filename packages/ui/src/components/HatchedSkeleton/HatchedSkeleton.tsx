import type { CSSProperties, HTMLAttributes } from 'react'

import { cn } from '../../lib/utils/cn'
import styles from './hatched-skeleton.module.css'

const BASE_SWEEP_SECONDS = 1.8
const BASE_DRIFT_SECONDS = 1

export interface HatchedSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Multiplier for the light sweep. */
  speed?: number
  /** Renders the block slightly recessed, with a soft inner shadow and an inner light edge. */
  inset?: boolean
  /** Slides the hairlines continuously to the right, looping on one stripe period. */
  drift?: boolean
}

/**
 * Experimental. A classic muted skeleton with barely-visible diagonal hairlines for a hint of
 * material, and a quick light sweep. Pure CSS: the sweep is a `transform` animation on a
 * pseudo-element, so it runs on the compositor with no JavaScript or per-frame repaint.
 */
export function HatchedSkeleton({
  className,
  speed = 1,
  inset = false,
  drift = false,
  style,
  ...props
}: HatchedSkeletonProps) {
  const safeSpeed = Math.max(speed, 0.01)
  const sweepDuration = `${BASE_SWEEP_SECONDS / safeSpeed}s`
  const driftDuration = `${BASE_DRIFT_SECONDS / safeSpeed}s`

  return (
    <div
      aria-hidden
      className={cn(
        styles.root,
        inset && styles.inset,
        drift && styles.drift,
        'rounded-md bg-muted text-foreground-lighter',
        className
      )}
      style={
        {
          '--hs-sweep-duration': sweepDuration,
          '--hs-drift-duration': driftDuration,
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  )
}
