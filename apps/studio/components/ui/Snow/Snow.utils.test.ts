import { describe, expect, it } from 'vitest'

import {
  advanceFlake,
  createFlake,
  DRIFT_COLUMN_WIDTH,
  getDriftColumnCount,
  getDriftHeight,
  getFlakeCount,
  getFlakeX,
  hasAnyDrift,
  hasLanded,
  MAX_DRIFT_HEIGHT,
  settleFlake,
} from './Snow.utils'

/** Deterministic stand-in for Math.random. */
const constantRandom = (value: number) => () => value

describe('getFlakeCount', () => {
  it('scales with viewport width', () => {
    expect(getFlakeCount(800)).toBeGreaterThan(getFlakeCount(500))
  })

  it('clamps narrow viewports to a visible minimum', () => {
    expect(getFlakeCount(0)).toBe(24)
    expect(getFlakeCount(320)).toBe(24)
  })

  it('caps wide viewports so a large monitor does not pay more', () => {
    expect(getFlakeCount(1920)).toBe(90)
    expect(getFlakeCount(5120)).toBe(90)
  })
})

describe('getDriftColumnCount', () => {
  it('spans the full viewport width', () => {
    const columns = getDriftColumnCount(100)
    expect(columns * DRIFT_COLUMN_WIDTH).toBeGreaterThanOrEqual(100)
  })

  it('never returns zero columns', () => {
    expect(getDriftColumnCount(0)).toBe(1)
  })
})

describe('createFlake', () => {
  it('spawns above the viewport by default', () => {
    const flake = createFlake(1000, 800, constantRandom(0.5))
    expect(flake.y).toBeLessThan(0)
  })

  it('spreads initial flakes through the viewport', () => {
    const flake = createFlake(1000, 800, constantRandom(0.5), true)
    expect(flake.y).toBe(400)
    expect(flake.x).toBe(500)
  })
})

describe('advanceFlake', () => {
  it('moves the flake down by its speed', () => {
    const flake = createFlake(1000, 800, constantRandom(0), true)
    const startY = flake.y
    advanceFlake(flake, 1)
    expect(flake.y).toBeCloseTo(startY + flake.speed)
  })

  it('sways horizontally around its spawn x', () => {
    const flake = createFlake(1000, 800, constantRandom(0.5), true)
    const positions = new Set<number>()
    for (let i = 0; i < 20; i++) {
      advanceFlake(flake, 0.5)
      positions.add(getFlakeX(flake))
    }
    expect(positions.size).toBeGreaterThan(1)
    for (const x of positions) {
      expect(Math.abs(x - flake.x)).toBeLessThanOrEqual(flake.sway)
    }
  })
})

describe('settleFlake', () => {
  it('builds depth in the landing column', () => {
    const drift = new Float32Array(10)
    settleFlake(drift, DRIFT_COLUMN_WIDTH * 5)
    expect(drift[5]).toBeGreaterThan(0)
  })

  it('spreads into neighbours so drifts slope', () => {
    const drift = new Float32Array(10)
    settleFlake(drift, DRIFT_COLUMN_WIDTH * 5)
    expect(drift[4]).toBeGreaterThan(0)
    expect(drift[6]).toBeGreaterThan(0)
    expect(drift[4]).toBeLessThan(drift[5])
  })

  it('caps depth so the drift cannot swallow the viewport', () => {
    const drift = new Float32Array(3)
    for (let i = 0; i < 5000; i++) settleFlake(drift, DRIFT_COLUMN_WIDTH)
    expect(drift[1]).toBe(MAX_DRIFT_HEIGHT)
  })

  it('clamps out-of-range positions into the array', () => {
    const drift = new Float32Array(4)
    settleFlake(drift, -500)
    settleFlake(drift, 99999)
    expect(drift[0]).toBeGreaterThan(0)
    expect(drift[3]).toBeGreaterThan(0)
  })

  it('is a no-op on an empty drift', () => {
    const drift = new Float32Array(0)
    expect(() => settleFlake(drift, 10)).not.toThrow()
    expect(getDriftHeight(drift, 10)).toBe(0)
  })
})

describe('hasAnyDrift', () => {
  it('is false before anything lands', () => {
    expect(hasAnyDrift(new Float32Array(5))).toBe(false)
  })

  it('is true once a flake has landed', () => {
    const drift = new Float32Array(5)
    settleFlake(drift, DRIFT_COLUMN_WIDTH * 2)
    expect(hasAnyDrift(drift)).toBe(true)
  })
})

describe('hasLanded', () => {
  it('lands a flake at the bottom of the viewport', () => {
    const flake = createFlake(1000, 800, constantRandom(0.5))
    flake.y = 800
    expect(hasLanded(flake, 800, 0)).toBe(true)
  })

  it('lands earlier where the drift is already deep', () => {
    const flake = createFlake(1000, 800, constantRandom(0.5))
    flake.y = 790
    expect(hasLanded(flake, 800, 0)).toBe(false)
    expect(hasLanded(flake, 800, 20)).toBe(true)
  })
})
