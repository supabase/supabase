'use client'

import type { HTMLAttributes, Ref } from 'react'

import { cn } from '../../lib/utils/cn'
import { DitheredSkeleton } from '../DitheredSkeleton/DitheredSkeleton'
import { DitheredSkeletonGif } from '../DitheredSkeleton/DitheredSkeletonGif'
import { DitheredSkeletonLite } from '../DitheredSkeleton/DitheredSkeletonLite'
import { GradientSkeleton } from '../GradientSkeleton/GradientSkeleton'
import { HatchedSkeleton } from '../HatchedSkeleton/HatchedSkeleton'
import { useSkeletonVariant } from './skeleton-variant-store'

export interface VariantSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** What the original variant renders: `Skeleton`'s pulse or `ShimmeringLoader`'s shimmer. */
  original: 'pulse' | 'shimmer'
  ref?: Ref<HTMLDivElement>
}

/**
 * Experimental. Renders the skeleton variant currently selected in the dev toolbar, which
 * defaults to `DitheredSkeletonGif` with its shine. Every variant is marked with
 * `data-skeleton-variant`.
 */
export function VariantSkeleton({ original, className, ref, ...props }: VariantSkeletonProps) {
  const variant = useSkeletonVariant()
  const shared = { ...props, className, 'data-skeleton-variant': variant }

  switch (variant) {
    case 'original':
      return (
        <div
          ref={ref}
          {...shared}
          className={cn(
            original === 'pulse'
              ? 'animate-pulse rounded-md bg-muted'
              : 'shimmering-loader-original',
            className
          )}
        />
      )
    case 'gif-no-shine':
      return <DitheredSkeletonGif ref={ref} shine={false} {...shared} />
    case 'hatched':
      return <HatchedSkeleton {...shared} />
    case 'hatched-drift':
      return <HatchedSkeleton drift {...shared} />
    case 'noise':
      return <HatchedSkeleton noise {...shared} />
    case 'noise-hatched-drift':
      return <HatchedSkeleton noise drift {...shared} />
    case 'hatched-inset':
      return <HatchedSkeleton inset {...shared} />
    case 'lite':
      return <DitheredSkeletonLite {...shared} />
    case 'gradient':
      return <GradientSkeleton {...shared} />
    case 'canvas':
      return <DitheredSkeleton {...shared} />
    default:
      return <DitheredSkeletonGif ref={ref} {...shared} />
  }
}
