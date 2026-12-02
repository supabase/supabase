import { describe, expect, it } from 'vitest'

import {
  advanceFlake,
  createFlake,
  createLedge,
  DRIFT_COLUMN_WIDTH,
  findLandingLedge,
  getCornerInset,
  getDriftColumnCount,
  getFlakeCount,
  getFlakeX,
  getLedgeDepth,
  getLedgeSurface,
  GROUND_MAX_DRIFT,
  getMaxDepth,
  hasAnyDrift,
  isWithinLedge,
  LEDGE_MAX_DRIFT,
  moveLedge,
  settleOnLedge,
  sortLedgesByHeight,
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
  it('spans the full width', () => {
    expect(getDriftColumnCount(100) * DRIFT_COLUMN_WIDTH).toBeGreaterThanOrEqual(100)
  })

  it('never returns zero columns', () => {
    expect(getDriftColumnCount(0)).toBe(1)
  })
})

describe('createFlake', () => {
  it('spawns above the viewport by default', () => {
    expect(createFlake(1000, 800, constantRandom(0.5)).y).toBeLessThan(0)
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

describe('isWithinLedge', () => {
  it('covers the ledge from its left to its right edge', () => {
    const ledge = createLedge(100, 200, 60)
    expect(isWithinLedge(ledge, 99)).toBe(false)
    expect(isWithinLedge(ledge, 100)).toBe(true)
    expect(isWithinLedge(ledge, 160)).toBe(true)
    expect(isWithinLedge(ledge, 161)).toBe(false)
  })
})

describe('settleOnLedge', () => {
  it('builds depth in the landing column', () => {
    const ledge = createLedge(0, 300, 120)
    const before = ledge.drift[5]
    settleOnLedge(ledge, DRIFT_COLUMN_WIDTH * 5)
    expect(ledge.drift[5]).toBeGreaterThan(before)
  })

  it('spreads into neighbours so drifts slope', () => {
    const ledge = createLedge(0, 300, 120)
    const before = [ledge.drift[4], ledge.drift[5], ledge.drift[6]]
    settleOnLedge(ledge, DRIFT_COLUMN_WIDTH * 5)

    expect(ledge.drift[4] - before[0]).toBeGreaterThan(0)
    expect(ledge.drift[6] - before[2]).toBeGreaterThan(0)
    expect(ledge.drift[4] - before[0]).toBeLessThan(ledge.drift[5] - before[1])
  })

  it('measures columns from the ledge left edge, not the viewport', () => {
    const ledge = createLedge(500, 300, 120)
    const before = [ledge.drift[0], ledge.drift[3]]
    settleOnLedge(ledge, 500 + DRIFT_COLUMN_WIDTH * 3)

    expect(ledge.drift[3]).toBeGreaterThan(before[1])
    expect(ledge.drift[0]).toBe(before[0])
  })

  it('caps element drifts shallower than the ground', () => {
    const ledge = createLedge(0, 300, 120)
    const ground = createLedge(0, 800, 120, GROUND_MAX_DRIFT)

    for (let i = 0; i < 5000; i++) {
      settleOnLedge(ledge, DRIFT_COLUMN_WIDTH)
      settleOnLedge(ground, DRIFT_COLUMN_WIDTH)
    }

    expect(ledge.drift[1]).toBe(LEDGE_MAX_DRIFT)
    expect(ground.drift[1]).toBe(GROUND_MAX_DRIFT)
    expect(LEDGE_MAX_DRIFT).toBeLessThan(GROUND_MAX_DRIFT)
  })

  it('clamps out-of-range positions into the array', () => {
    const ledge = createLedge(0, 300, 40)
    const before = [ledge.drift[0], ledge.drift[ledge.drift.length - 1]]

    settleOnLedge(ledge, -500)
    settleOnLedge(ledge, 99999)

    expect(ledge.drift[0]).toBeGreaterThan(before[0])
    expect(ledge.drift[ledge.drift.length - 1]).toBeGreaterThan(before[1])
  })
})

describe('getLedgeSurface', () => {
  it('sits just above the ledge top, on the starting dusting', () => {
    const ledge = createLedge(0, 300, 60)
    expect(getLedgeSurface(ledge, 10)).toBeLessThan(300)
    expect(getLedgeSurface(ledge, 10)).toBeGreaterThan(300 - LEDGE_MAX_DRIFT)
  })

  it('rises as drift accumulates', () => {
    const ledge = createLedge(0, 300, 60)
    const before = getLedgeSurface(ledge, 10)
    settleOnLedge(ledge, 10)
    expect(getLedgeSurface(ledge, 10)).toBeLessThan(before)
  })
})

describe('moveLedge', () => {
  it('keeps the drift when the element scrolls', () => {
    const ledge = createLedge(0, 300, 60)
    settleOnLedge(ledge, 12)
    const depth = getLedgeDepth(ledge, 12)

    moveLedge(ledge, 0, 120)

    expect(getLedgeDepth(ledge, 12)).toBe(depth)
    expect(getLedgeSurface(ledge, 12)).toBe(120 - depth)
  })
})

describe('findLandingLedge', () => {
  const card = createLedge(100, 300, 120)
  const ground = createLedge(0, 800, 1000, GROUND_MAX_DRIFT)
  const ledges = sortLedgesByHeight([ground, card])

  it('lands on a ledge the flake crossed this step', () => {
    expect(findLandingLedge(ledges, 150, 298, 302)).toBe(card)
  })

  it('ignores a ledge the flake is beside rather than above', () => {
    expect(findLandingLedge(ledges, 50, 298, 302)).toBeUndefined()
  })

  it('returns nothing while the flake is still in open space', () => {
    expect(findLandingLedge(ledges, 150, 100, 140)).toBeUndefined()
  })

  it('catches a fast flake that would otherwise skip a thin ledge', () => {
    expect(findLandingLedge(ledges, 150, 250, 400)).toBe(card)
  })

  it('falls through to the ground when no element is above it', () => {
    expect(findLandingLedge(ledges, 50, 780, 820)).toBe(ground)
  })

  it('prefers the higher ledge when two overlap', () => {
    const high = createLedge(0, 200, 400)
    const low = createLedge(0, 400, 400)
    const ordered = sortLedgesByHeight([low, high])

    expect(findLandingLedge(ordered, 100, 150, 450)).toBe(high)
  })
})

describe('the starting dusting', () => {
  it('gives every ledge a shallow drift straight away', () => {
    const ledge = createLedge(0, 300, 60)
    expect(hasAnyDrift(ledge)).toBe(true)
    expect(getMaxDepth(ledge)).toBeGreaterThan(0)
    expect(getMaxDepth(ledge)).toBeLessThan(LEDGE_MAX_DRIFT)
  })

  it('varies across columns, so the dusting is not a flat bar', () => {
    const ledge = createLedge(0, 300, 400)
    expect(new Set(Array.from(ledge.drift)).size).toBeGreaterThan(1)
  })

  it('never starts deeper than the ledge allows', () => {
    const shallow = createLedge(0, 300, 60, 0.5)
    expect(getMaxDepth(shallow)).toBeLessThanOrEqual(0.5)
  })

  it('deepens where flakes land', () => {
    const ledge = createLedge(0, 300, 60)
    const before = getLedgeDepth(ledge, DRIFT_COLUMN_WIDTH * 2)
    settleOnLedge(ledge, DRIFT_COLUMN_WIDTH * 2)
    expect(getLedgeDepth(ledge, DRIFT_COLUMN_WIDTH * 2)).toBeGreaterThan(before)
  })
})

describe('getCornerInset', () => {
  it('reads a pixel radius', () => {
    expect(getCornerInset('6px', 100)).toBe(6)
  })

  it('resolves a percentage against the edge', () => {
    expect(getCornerInset('10%', 200)).toBe(20)
  })

  it('caps at half the edge, so a pill does not inset past its middle', () => {
    expect(getCornerInset('9999px', 64)).toBe(32)
    expect(getCornerInset('50%', 64)).toBe(32)
  })

  it('treats a missing or unparseable radius as square', () => {
    expect(getCornerInset('', 100)).toBe(0)
    expect(getCornerInset('auto', 100)).toBe(0)
  })

  it('never returns a negative inset', () => {
    expect(getCornerInset('-10px', 100)).toBe(0)
  })
})
