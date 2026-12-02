/**
 * Particle maths for the seasonal snow effect.
 *
 * Kept free of DOM and React so the behaviour can be unit tested, and so the
 * animation loop in `Snow.tsx` stays a thin shell over these functions.
 *
 * Snow settles on "ledges": the bottom of the viewport plus the top edge of
 * any element the page opted in. A ledge owns its accumulated depth, so
 * scrolling moves a drift with its element instead of resetting it.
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

export type Ledge = {
  /** Viewport x of the ledge's left edge. */
  left: number
  /** Viewport y of the surface snow rests on. */
  top: number
  width: number
  /** Accumulated depth per column, left to right. */
  drift: Float32Array
  maxDepth: number
}

/** Width of one column of accumulated drift, in CSS pixels. */
export const DRIFT_COLUMN_WIDTH = 10

/** How deep the drift along the bottom of the viewport is allowed to get. */
export const GROUND_MAX_DRIFT = 22

/** Shallower on element edges, where a deep drift would bury the UI. */
export const LEDGE_MAX_DRIFT = 7

/**
 * How long new flakes keep spawning. After this the remaining flakes finish
 * falling and the animation loop stops, so an idle dashboard tab is not
 * animating indefinitely.
 */
export const SNOW_SPAWN_DURATION_MS = 25_000

const MIN_FLAKES = 24
const MAX_FLAKES = 90
const FLAKES_PER_PIXEL_OF_WIDTH = 1 / 16

/**
 * Depth one landed flake adds to its own column.
 *
 * Far more than a flake's own size: a drift built one flake-width at a time
 * would take minutes to become visible across a wide card, which is longer
 * than anyone looks at the page.
 */
const SETTLE_AMOUNT = 1.8

/** Depth it adds to each neighbouring column, so drifts slope instead of spiking. */
const SETTLE_SPREAD_AMOUNT = 0.9

/**
 * Every ledge starts under a thin dusting, so snow is resting on the UI from
 * the first frame rather than a minute in. Falling flakes deepen it from there.
 * A sine rather than noise keeps it cheap and deterministic.
 */
const BASE_DEPTH = 1.5
const BASE_VARIATION = 0.7

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Particle count for a viewport width, scaled down on narrow screens and
 * capped so a wide monitor does not pay for thousands of particles.
 */
export function getFlakeCount(viewportWidth: number): number {
  return Math.round(clamp(viewportWidth * FLAKES_PER_PIXEL_OF_WIDTH, MIN_FLAKES, MAX_FLAKES))
}

/** Number of drift columns needed to span a width. */
export function getDriftColumnCount(width: number): number {
  return Math.max(1, Math.ceil(width / DRIFT_COLUMN_WIDTH))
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
    speed: random() * 40 + 35,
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

export function createLedge(
  left: number,
  top: number,
  width: number,
  maxDepth: number = LEDGE_MAX_DRIFT
): Ledge {
  const drift = new Float32Array(getDriftColumnCount(width))
  for (let column = 0; column < drift.length; column++) {
    drift[column] = Math.min(maxDepth, BASE_DEPTH + Math.sin(column * 0.6) * BASE_VARIATION)
  }

  return { left, top, width, drift, maxDepth }
}

/**
 * Moves a ledge without touching its drift, so snow already resting on an
 * element stays put while the page scrolls.
 */
export function moveLedge(ledge: Ledge, left: number, top: number): void {
  ledge.left = left
  ledge.top = top
}

export function isWithinLedge(ledge: Ledge, x: number): boolean {
  return x >= ledge.left && x <= ledge.left + ledge.width
}

/** Accumulated depth, in pixels, at a viewport x. */
export function getLedgeDepth(ledge: Ledge, x: number): number {
  if (ledge.drift.length === 0) return 0
  const column = clamp(Math.floor((x - ledge.left) / DRIFT_COLUMN_WIDTH), 0, ledge.drift.length - 1)
  return ledge.drift[column]
}

/** Viewport y that a flake lands on at this x, i.e. the top of the drift. */
export function getLedgeSurface(ledge: Ledge, x: number): number {
  return ledge.top - getLedgeDepth(ledge, x)
}

function addDepth(ledge: Ledge, column: number, amount: number): void {
  if (column < 0 || column >= ledge.drift.length) return
  ledge.drift[column] = Math.min(ledge.maxDepth, ledge.drift[column] + amount)
}

/**
 * Records a landed flake, spreading a little depth into the neighbouring
 * columns so the drift reads as a slope rather than a comb.
 */
export function settleOnLedge(ledge: Ledge, x: number): void {
  if (ledge.drift.length === 0) return
  const column = clamp(Math.floor((x - ledge.left) / DRIFT_COLUMN_WIDTH), 0, ledge.drift.length - 1)

  addDepth(ledge, column, SETTLE_AMOUNT)
  addDepth(ledge, column - 1, SETTLE_SPREAD_AMOUNT)
  addDepth(ledge, column + 1, SETTLE_SPREAD_AMOUNT)
}

/**
 * The ledge a flake crossed during this step, or undefined if it is still
 * falling through open space.
 *
 * Tests the crossing rather than the overlap, so a flake cannot fall through a
 * thin ledge between two frames. `ledges` must be ordered topmost first, so a
 * flake lands on the first surface it meets.
 */
export function findLandingLedge(
  ledges: readonly Ledge[],
  x: number,
  previousBottom: number,
  bottom: number
): Ledge | undefined {
  for (const ledge of ledges) {
    if (!isWithinLedge(ledge, x)) continue

    const surface = getLedgeSurface(ledge, x)
    if (previousBottom <= surface && bottom >= surface) return ledge
  }

  return undefined
}

export function hasAnyDrift(ledge: Ledge): boolean {
  return ledge.drift.some((depth) => depth > 0)
}

/** Deepest point of a ledge's drift, used by the tests and for debugging. */
export function getMaxDepth(ledge: Ledge): number {
  return ledge.drift.reduce((deepest, depth) => Math.max(deepest, depth), 0)
}

/** Topmost first, which is the order `findLandingLedge` expects. */
export function sortLedgesByHeight(ledges: Ledge[]): Ledge[] {
  return ledges.sort((a, b) => a.top - b.top)
}

/**
 * Corner radius of a ledge edge, in pixels, from a computed style value.
 *
 * Snow lying flat across a rounded corner reads as floating, because there is
 * no edge under its ends — so a drift is inset by this much at each side.
 * Capped at half the edge, so a pill or a circle cannot inset past its middle.
 */
export function getCornerInset(value: string, edgeWidth: number): number {
  const parsed = Number.parseFloat(value)
  if (!Number.isFinite(parsed)) return 0

  const pixels = value.trim().endsWith('%') ? (parsed / 100) * edgeWidth : parsed
  return clamp(pixels, 0, edgeWidth / 2)
}
