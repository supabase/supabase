import { describe, expect, it } from 'vitest'

import {
  advance,
  createGameState,
  createRunningGameState,
  getDisplayScore,
  getObstacleBox,
  getSantaBox,
  getSpeed,
  GROUND_Y,
  isColliding,
  isGrounded,
  jump,
  WORLD_WIDTH,
  type GameState,
} from './SupaSantaGame.utils'

const FRAME = 1 / 60

/** Runs the world forward with a fixed random source, for repeatable spawns. */
const run = (state: GameState, seconds: number, random: () => number = () => 0.5) => {
  const frames = Math.round(seconds / FRAME)
  for (let i = 0; i < frames; i++) {
    if (advance(state, FRAME, random)) return true
  }
  return false
}

describe('createGameState', () => {
  it('starts idle, grounded and scoreless', () => {
    const state = createGameState()
    expect(state.status).toBe('ready')
    expect(isGrounded(state)).toBe(true)
    expect(getDisplayScore(state)).toBe(0)
    expect(state.obstacles).toHaveLength(0)
  })
})

describe('jump', () => {
  it('starts the run from the ready state', () => {
    const state = createGameState()
    jump(state)
    expect(state.status).toBe('running')
  })

  it('lifts Santa off the ground', () => {
    const state = createRunningGameState()
    jump(state)
    advance(state, FRAME)
    expect(state.santaHeight).toBeGreaterThan(0)
  })

  it('is ignored mid-air, so holding the key cannot fly', () => {
    const state = createRunningGameState()
    jump(state)
    advance(state, FRAME)

    const velocityMidAir = state.santaVelocity
    jump(state)
    expect(state.santaVelocity).toBe(velocityMidAir)
  })

  it('does nothing once the run is over', () => {
    const state = createRunningGameState()
    state.status = 'over'
    jump(state)
    expect(state.status).toBe('over')
  })
})

describe('advance', () => {
  it('does nothing unless the run is in progress', () => {
    const state = createGameState()
    advance(state, FRAME)
    expect(state.distance).toBe(0)
    expect(getDisplayScore(state)).toBe(0)
  })

  it('brings Santa back to the ground after a jump', () => {
    const state = createRunningGameState()
    jump(state)
    run(state, 1.5, () => 0.99)
    expect(isGrounded(state)).toBe(true)
  })

  it('accumulates score as the world travels', () => {
    const state = createRunningGameState()
    run(state, 1, () => 0.99)
    expect(getDisplayScore(state)).toBeGreaterThan(0)
  })

  it('spawns obstacles and scrolls them leftward', () => {
    const state = createRunningGameState()
    run(state, 1.5, () => 0.99)
    expect(state.obstacles.length).toBeGreaterThan(0)
    expect(state.obstacles[0].x).toBeLessThan(WORLD_WIDTH)
  })

  it('ends the run when Santa hits an obstacle', () => {
    const state = createRunningGameState()
    state.obstacles = [{ kind: 'gift', x: 56, width: 20, height: 20, variant: 0.5 }]

    expect(advance(state, FRAME)).toBe(true)
    expect(state.status).toBe('over')
  })

  it('lets a well-timed jump clear an obstacle', () => {
    const state = createRunningGameState()
    // Close enough that jumping now puts Santa overhead as it arrives.
    state.obstacles = [{ kind: 'gift', x: 180, width: 20, height: 20, variant: 0.5 }]
    state.distanceToNextObstacle = Number.POSITIVE_INFINITY

    jump(state)
    const hasHit = run(state, 1, () => 0.99)

    expect(hasHit).toBe(false)
    expect(state.status).toBe('running')
  })
})

describe('getSpeed', () => {
  it('ramps up with score', () => {
    expect(getSpeed(100)).toBeGreaterThan(getSpeed(0))
  })

  it('caps, so the game stays playable at high scores', () => {
    expect(getSpeed(100_000)).toBe(getSpeed(1_000_000))
  })
})

describe('collision boxes', () => {
  it('insets the Santa hit box, so a near miss is not a hit', () => {
    const state = createRunningGameState()
    const box = getSantaBox(state)
    expect(box.width).toBeLessThan(24)
    expect(box.height).toBeLessThan(30)
  })

  it('sits obstacles on the ground line', () => {
    const box = getObstacleBox({ kind: 'gift', x: 100, width: 20, height: 20, variant: 0 })
    expect(box.y + box.height).toBe(GROUND_Y)
  })

  it('detects overlap only when boxes actually intersect', () => {
    const a = { x: 0, y: 0, width: 10, height: 10 }
    expect(isColliding(a, { x: 5, y: 5, width: 10, height: 10 })).toBe(true)
    expect(isColliding(a, { x: 10, y: 0, width: 10, height: 10 })).toBe(false)
    expect(isColliding(a, { x: 0, y: 20, width: 10, height: 10 })).toBe(false)
  })
})
