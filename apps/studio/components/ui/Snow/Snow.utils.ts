/**
 * Particle maths for the seasonal snow effect.
 *
 * Kept free of DOM and React so the behaviour can be unit tested, and so the
 * animation loop in `Snow.tsx` stays a thin shell over these functions.
 */

export type Flake = {
  x: number
  y: number
  radius: number
  /** Fall speed in CSS pixels per second. */
  speed: number
  /** Horizontal sway amplitude in CSS pixels. */
  sway: number
  phase: number
  opacity: number
}

/** Width of one column of the accumulated drift, in CSS pixels. */
export const DRIFT_COLUMN_WIDTH = 6

/** How deep the drift along the bottom of the viewport is allowed to get. */
export const MAX_DRIFT_HEIGHT = 26

/**
 * How long new flakes keep spawning. After this the remaining flakes finish
 * falling and the animation loop stops, so an idle dashboard tab is not
 * animating indefinitely.
 */
export const SNOW_SPAWN_DURATION_MS = 25_000

const MIN_FLAKES = 24
const MAX_FLAKES = 90
const FLAKES_PER_PIXEL_OF_WIDTH = 1 / 16

/** Depth one landed flake adds to its own column. */
const SETTLE_AMOUNT = 0.55

/** Depth it adds to each neighbouring column, so drifts slope instead of spiking. */
const SETTLE_SPREAD_AMOUNT = 0.18

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Particle count for a viewport width, scaled down on narrow screens and
 * capped so a wide monitor does not pay for thousands of particles.
 */
export function getFlakeCount(viewportWidth: number): number {
  return Math.round(clamp(viewportWidth * FLAKES_PER_PIXEL_OF_WIDTH, MIN_FLAKES, MAX_FLAKES))
}

/** Number of drift columns needed to span a viewport width. */
export function getDriftColumnCount(viewportWidth: number): number {
  return Math.max(1, Math.ceil(viewportWidth / DRIFT_COLUMN_WIDTH))
}

/**
 * @param isInitial Spreads the flake over the full height, so the first frame
 * already looks like snow in progress rather than a blank screen.
 */
export function createFlake(
  viewportWidth: number,
  viewportHeight: number,
  random: () => number,
  isInitial = false
): Flake {
  return {
    x: random() * viewportWidth,
    y: isInitial ? random() * viewportHeight : -(random() * 40) - 8,
    radius: random() * 1.7 + 0.8,
    speed: random() * 22 + 14,
    sway: random() * 10 + 3,
    phase: random() * Math.PI * 2,
    opacity: random() * 0.35 + 0.35,
  }
}

export function advanceFlake(flake: Flake, deltaSeconds: number): void {
  flake.y += flake.speed * deltaSeconds
  flake.phase += deltaSeconds * 1.2
}

/** Horizontal position including sway. */
export function getFlakeX(flake: Flake): number {
  return flake.x + Math.sin(flake.phase) * flake.sway
}

/** Drift depth, in pixels, at a horizontal position. */
export function getDriftHeight(drift: Float32Array, x: number): number {
  if (drift.length === 0) return 0
  const index = clamp(Math.floor(x / DRIFT_COLUMN_WIDTH), 0, drift.length - 1)
  return drift[index]
}

function addDrift(drift: Float32Array, index: number, amount: number): void {
  if (index < 0 || index >= drift.length) return
  drift[index] = Math.min(MAX_DRIFT_HEIGHT, drift[index] + amount)
}

/**
 * Records a landed flake, spreading a little depth into the neighbouring
 * columns so the drift reads as a slope rather than a comb.
 */
export function settleFlake(drift: Float32Array, x: number): void {
  if (drift.length === 0) return
  const index = clamp(Math.floor(x / DRIFT_COLUMN_WIDTH), 0, drift.length - 1)

  addDrift(drift, index, SETTLE_AMOUNT)
  addDrift(drift, index - 1, SETTLE_SPREAD_AMOUNT)
  addDrift(drift, index + 1, SETTLE_SPREAD_AMOUNT)
}

/** Whether a flake has reached the drift (or the bottom of the viewport). */
export function hasLanded(flake: Flake, viewportHeight: number, driftHeight: number): boolean {
  return flake.y + flake.radius >= viewportHeight - driftHeight
}

export function hasAnyDrift(drift: Float32Array): boolean {
  return drift.some((depth) => depth > 0)
}
