/**
 * Game logic for the seasonal 404 runner.
 *
 * Pure and DOM-free: the canvas shell in `SupaSantaGame.tsx` only feeds it a
 * time delta and reads the result back out, which keeps the rules testable.
 */

/** Logical world size. The canvas scales this to whatever width it is given. */
export const WORLD_WIDTH = 640
export const WORLD_HEIGHT = 180

/** Y of the ground line, in world coordinates (y grows downward when drawing). */
export const GROUND_Y = 148

export const SANTA_X = 56
export const SANTA_WIDTH = 24
export const SANTA_HEIGHT = 30

const GRAVITY = 1900
const JUMP_SPEED = 560

const BASE_SPEED = 290
const MAX_SPEED = 620
/** How much the world speeds up per point scored. */
const SPEED_GAIN_PER_POINT = 0.22

const SCORE_PER_PIXEL = 0.1

/** Collision forgiveness, in world pixels, applied to each side of Santa. */
const HIT_BOX_INSET = 4

export type ObstacleKind = 'gift' | 'snowman' | 'elephant'

export type Obstacle = {
  kind: ObstacleKind
  x: number
  width: number
  height: number
  /** Stable per-obstacle randomness, so drawing does not jitter between frames. */
  variant: number
}

export type GameStatus = 'ready' | 'running' | 'over'

export type GameState = {
  status: GameStatus
  /** Santa's height above the ground, in world pixels. */
  santaHeight: number
  santaVelocity: number
  obstacles: Obstacle[]
  score: number
  /** World pixels still to travel before the next obstacle spawns. */
  distanceToNextObstacle: number
  /** Total distance travelled, used to animate the ground and Santa's legs. */
  distance: number
}

export type Box = { x: number; y: number; width: number; height: number }

const OBSTACLE_SIZES: Record<ObstacleKind, { width: number; height: number }> = {
  gift: { width: 20, height: 20 },
  snowman: { width: 22, height: 34 },
  elephant: { width: 42, height: 28 },
}

export function createGameState(): GameState {
  return {
    status: 'ready',
    santaHeight: 0,
    santaVelocity: 0,
    obstacles: [],
    score: 0,
    distanceToNextObstacle: 320,
    distance: 0,
  }
}

/** World speed at the current score, ramping up and then holding. */
export function getSpeed(score: number): number {
  return Math.min(MAX_SPEED, BASE_SPEED + score * SPEED_GAIN_PER_POINT)
}

export function isGrounded(state: GameState): boolean {
  return state.santaHeight <= 0
}

/**
 * Starts the run, or makes Santa jump. Ignored mid-air, so holding the key
 * does not let you fly.
 */
export function jump(state: GameState): void {
  if (state.status === 'over') return
  if (state.status === 'ready') state.status = 'running'
  if (!isGrounded(state)) return

  state.santaVelocity = JUMP_SPEED
}

/** A fresh state that is already running, for "press to play again". */
export function createRunningGameState(): GameState {
  return { ...createGameState(), status: 'running' }
}

function pickObstacle(random: () => number): Obstacle {
  const roll = random()
  const kind: ObstacleKind = roll < 0.45 ? 'gift' : roll < 0.78 ? 'snowman' : 'elephant'
  const { width, height } = OBSTACLE_SIZES[kind]

  return { kind, x: WORLD_WIDTH, width, height, variant: random() }
}

/**
 * Gap to the next obstacle. Scales with speed so the window to react stays
 * roughly constant as the run gets faster — the run should get harder because
 * there is less time to react, not because a jump becomes impossible.
 */
function getNextGap(speed: number, random: () => number): number {
  const speedRatio = speed / BASE_SPEED
  const minGap = 230 * speedRatio
  const maxGap = 430 * speedRatio
  return minGap + random() * (maxGap - minGap)
}

export function getSantaBox(state: GameState): Box {
  return {
    x: SANTA_X + HIT_BOX_INSET,
    y: GROUND_Y - state.santaHeight - SANTA_HEIGHT + HIT_BOX_INSET,
    width: SANTA_WIDTH - HIT_BOX_INSET * 2,
    height: SANTA_HEIGHT - HIT_BOX_INSET * 2,
  }
}

export function getObstacleBox(obstacle: Obstacle): Box {
  return {
    x: obstacle.x,
    y: GROUND_Y - obstacle.height,
    width: obstacle.width,
    height: obstacle.height,
  }
}

export function isColliding(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

/**
 * Advances the world by `deltaSeconds`, mutating `state`.
 *
 * Returns true if this step ended the run, so the caller can record a score
 * without diffing state itself.
 */
export function advance(
  state: GameState,
  deltaSeconds: number,
  random: () => number = Math.random
): boolean {
  if (state.status !== 'running') return false

  const speed = getSpeed(state.score)
  const travelled = speed * deltaSeconds

  state.distance += travelled
  state.score += travelled * SCORE_PER_PIXEL

  state.santaVelocity -= GRAVITY * deltaSeconds
  state.santaHeight += state.santaVelocity * deltaSeconds
  if (state.santaHeight <= 0) {
    state.santaHeight = 0
    state.santaVelocity = 0
  }

  for (const obstacle of state.obstacles) {
    obstacle.x -= travelled
  }
  state.obstacles = state.obstacles.filter((obstacle) => obstacle.x + obstacle.width > 0)

  state.distanceToNextObstacle -= travelled
  if (state.distanceToNextObstacle <= 0) {
    state.obstacles.push(pickObstacle(random))
    state.distanceToNextObstacle = getNextGap(speed, random)
  }

  const santaBox = getSantaBox(state)
  const hasHit = state.obstacles.some((obstacle) => isColliding(santaBox, getObstacleBox(obstacle)))

  if (hasHit) {
    state.status = 'over'
    return true
  }

  return false
}

export function getDisplayScore(state: GameState): number {
  return Math.floor(state.score)
}
