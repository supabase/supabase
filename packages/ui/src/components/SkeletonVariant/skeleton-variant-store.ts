'use client'

import { useSyncExternalStore } from 'react'

/**
 * Experimental skeleton variants that `Skeleton` and `ShimmeringLoader` can render. The dev
 * toolbar switches between them live, so they can be compared across a real app.
 */
export const SKELETON_VARIANTS = [
  {
    id: 'gif',
    label: 'GIF + shine',
    description: 'Drifting film grain from a GIF mask, with a soft light sweep.',
  },
  {
    id: 'gif-no-shine',
    label: 'GIF',
    description: 'Drifting film grain only. No per-frame work at all.',
  },
  {
    id: 'hatched',
    label: 'Hatched',
    description: 'Muted block with faint diagonal lines, a hairline ring and a quick sweep.',
  },
  {
    id: 'hatched-drift',
    label: 'Hatched drift',
    description: 'Hatched, with the hairlines sliding continuously to the right.',
  },
  {
    id: 'noise',
    label: 'Noise',
    description: 'Hatched drift, with a soft animated noise instead of the hairlines.',
  },
  {
    id: 'noise-hatched-drift',
    label: 'Noise + hatched drift',
    description: 'Soft animated noise, with the hairlines drifting on top.',
  },
  {
    id: 'hatched-inset',
    label: 'Hatched inset',
    description: 'Hatched, pressed slightly into the surface.',
  },
  {
    id: 'lite',
    label: 'Lite',
    description: 'Static dither tiles with a stepped light sweep.',
  },
  {
    id: 'gradient',
    label: 'Gradient',
    description: 'Smooth drifting pools of light, no texture.',
  },
  {
    id: 'canvas',
    label: 'Canvas',
    description: 'Procedural dither drawn every frame. The heaviest option.',
  },
  {
    id: 'original',
    label: 'Original',
    description: 'The pulse and shimmer from before these experiments.',
  },
] as const

export type SkeletonVariant = (typeof SKELETON_VARIANTS)[number]['id']

export const DEFAULT_SKELETON_VARIANT: SkeletonVariant = 'gif'

const STORAGE_KEY = 'skeleton-variant'

// Overrides only apply where the dev toolbar exists, so production always renders the default.
// Literal process.env reference so the bundler inlines it. Keep in sync with packages/dev-tools.
const env = process.env.NEXT_PUBLIC_ENVIRONMENT
const CAN_OVERRIDE = env === 'local' || env === 'staging'

const listeners = new Set<() => void>()
let current: SkeletonVariant | null = null

function isSkeletonVariant(value: unknown): value is SkeletonVariant {
  return SKELETON_VARIANTS.some((variant) => variant.id === value)
}

function readStoredVariant(): SkeletonVariant {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return isSkeletonVariant(stored) ? stored : DEFAULT_SKELETON_VARIANT
  } catch {
    return DEFAULT_SKELETON_VARIANT
  }
}

function getSnapshot(): SkeletonVariant {
  if (!CAN_OVERRIDE) return DEFAULT_SKELETON_VARIANT
  current ??= readStoredVariant()
  return current
}

function getServerSnapshot(): SkeletonVariant {
  return DEFAULT_SKELETON_VARIANT
}

function notify() {
  listeners.forEach((listener) => listener())
}

// Keeps every open tab on the same variant.
function handleStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return
  current = isSkeletonVariant(event.newValue) ? event.newValue : DEFAULT_SKELETON_VARIANT
  notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (CAN_OVERRIDE && listeners.size === 1) window.addEventListener('storage', handleStorage)
  return () => {
    listeners.delete(listener)
    if (CAN_OVERRIDE && listeners.size === 0) window.removeEventListener('storage', handleStorage)
  }
}

/** Switches every mounted `Skeleton` and `ShimmeringLoader` to `variant`. No-op in production. */
export function setSkeletonVariant(variant: SkeletonVariant) {
  if (!CAN_OVERRIDE) return
  current = variant
  try {
    if (variant === DEFAULT_SKELETON_VARIANT) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, variant)
  } catch {}
  notify()
}

export function useSkeletonVariant(): SkeletonVariant {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
