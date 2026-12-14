import { describe, expect, it } from 'vitest'

import type { Span } from './types'
import {
  areAllCollapsed,
  buildTraceIndex,
  clampWindow,
  collapsedChildMidpoints,
  computeMinimapRects,
  createTimeScale,
  effectiveEndMs,
  flattenTree,
  formatAttributeValue,
  formatDuration,
  formatMs,
  getSpanBounds,
  getTimingPlacement,
  getTraceDepth,
  MAX_COLLAPSED_MARKS,
  niceTickStep,
  resizeWindow,
  toggleAllCollapsed,
} from './utils'

const span = (id: string, startMs: number, endMs: number | null, parentId: string | null = null) =>
  ({
    id,
    parentId,
    traceId: 't',
    name: id,
    startMs,
    endMs,
    status: 'ok',
    attributes: {},
    events: [],
  }) satisfies Span

describe('buildTraceIndex', () => {
  it('isLive is true only when a span has no end', () => {
    expect(buildTraceIndex([span('a', 0, 10)]).isLive).toBe(false)
    expect(buildTraceIndex([span('a', 0, 10), span('b', 5, null, 'a')]).isLive).toBe(true)
  })

  it('applies minRangeMs as a floor only while live', () => {
    const live = [span('a', 100, 110), span('b', 105, null, 'a')]
    expect(buildTraceIndex(live, 120, 500).bounds).toEqual([100, 600])
    expect(buildTraceIndex(live, 120).bounds).toEqual([100, 120])
    expect(buildTraceIndex(live, 700, 500).bounds).toEqual([100, 700])

    const finished = [span('a', 100, 110)]
    expect(buildTraceIndex(finished, undefined, 500).bounds).toEqual([100, 110])
  })

  it('slowestId ignores running spans and breaks ties by first encountered', () => {
    const spans = [span('a', 0, 10), span('b', 0, 50, 'a'), span('c', 0, null, 'a')]
    expect(buildTraceIndex(spans, 1000).slowestId).toBe('b')

    const tie = [span('a', 0, 20), span('b', 5, 25, 'a'), span('c', 0, 5, 'a')]
    expect(buildTraceIndex(tie).slowestId).toBe('a')
  })

  it('slowestId is null when no span has finished', () => {
    expect(buildTraceIndex([span('a', 0, null)]).slowestId).toBeNull()
    expect(buildTraceIndex([]).slowestId).toBeNull()
  })
})

describe('getTraceDepth', () => {
  it('is 0 for an empty trace', () => {
    expect(getTraceDepth(buildTraceIndex([]))).toBe(0)
  })

  it('is 1 for a single root with no children', () => {
    expect(getTraceDepth(buildTraceIndex([span('a', 0, 10)]))).toBe(1)
  })

  it('counts the deepest chain, not just the longest sibling list', () => {
    const spans = [
      span('root', 0, 100),
      span('a', 0, 50, 'root'),
      span('b', 0, 50, 'root'),
      span('c', 0, 50, 'root'),
      span('a1', 0, 25, 'a'),
      span('a2', 0, 25, 'a1'),
    ]
    expect(getTraceDepth(buildTraceIndex(spans))).toBe(4)
  })
})

describe('createTimeScale', () => {
  it('maps time to position and back', () => {
    const scale = createTimeScale([100, 200], 500, 100)
    expect(scale.toX(150)).toBe(250)
    expect(scale.toFraction(200)).toBe(1)
    expect(scale.toMs(250)).toBe(150)
  })

  it('handles an empty window', () => {
    const scale = createTimeScale([5, 5], 500, 5)
    expect(scale.toX(5)).toBe(0)
    expect(scale.toMs(100)).toBe(5)
  })
})

describe('ticks', () => {
  it('picks the smallest nice step that fits the width', () => {
    expect(niceTickStep(1000, 10)).toBe(100)
    expect(niceTickStep(1000, 3)).toBe(500)
    expect(niceTickStep(7_200_000 * 4, 2)).toBe(14_400_000)
  })

  it('formats labels with enough precision for the step', () => {
    expect(formatMs(0, 100)).toBe('0ms')
    expect(formatMs(0.5, 0.5)).toBe('500µs')
    expect(formatMs(250, 50)).toBe('250ms')
    expect(formatMs(1200, 200)).toBe('1.2s')
    expect(formatMs(2000, 1000)).toBe('2s')
    expect(formatMs(90_000, 30_000)).toBe('1m 30s')
    expect(formatMs(5_400_000, 1_800_000)).toBe('1h 30m')
  })

  it('places ticks as fractions of the window', () => {
    const { ticks } = createTimeScale([100, 1100], 800, 100)
    expect(ticks.map((tick) => tick.label)).toEqual([
      '0ms',
      '100ms',
      '200ms',
      '300ms',
      '400ms',
      '500ms',
      '600ms',
      '700ms',
      '800ms',
      '900ms',
      '1s',
    ])
    expect(ticks[1]).toMatchObject({ ms: 200, fraction: 0.1 })
  })

  it('has no ticks for an empty window or zero width', () => {
    expect(createTimeScale([5, 5], 800, 5).ticks).toEqual([])
    expect(createTimeScale([0, 100], 0, 0).ticks).toEqual([])
  })

  it('subdivides each major step into evenly spaced minor ticks', () => {
    const { minorTicks } = createTimeScale([100, 1100], 800, 100)
    // 11 major ticks at every 100ms, 4 minor ticks per 100ms gap, none overlapping a major tick.
    expect(minorTicks).toHaveLength(40)
    expect(minorTicks[0]).toBeCloseTo(0.02)
    expect(minorTicks).not.toContainEqual(expect.closeTo(0, 5))
    expect(minorTicks).not.toContainEqual(expect.closeTo(0.1, 5))
  })

  it('has no minor ticks for an empty window or zero width', () => {
    expect(createTimeScale([5, 5], 800, 5).minorTicks).toEqual([])
    expect(createTimeScale([0, 100], 0, 0).minorTicks).toEqual([])
  })
})

describe('flattenTree', () => {
  const spans = [
    span('root', 0, 100),
    span('a', 10, 50, 'root'),
    span('a1', 20, 30, 'a'),
    span('b', 60, 90, 'root'),
  ]
  const ids = (collapsed: string[] = [], input: Span[] = spans) =>
    flattenTree(buildTraceIndex(input), new Set(collapsed)).map((row) => row.span.id)

  it('orders rows depth-first by start time with depth and expansion state', () => {
    const rows = flattenTree(buildTraceIndex(spans), new Set())
    expect(rows.map((row) => [row.span.id, row.depth])).toEqual([
      ['root', 0],
      ['a', 1],
      ['a1', 2],
      ['b', 1],
    ])
    expect(rows[1]).toMatchObject({ hasChildren: true, isExpanded: true, childCount: 1 })
    expect(rows[2]).toMatchObject({ hasChildren: false, isExpanded: false, childCount: 0 })
  })

  it('counts direct children regardless of collapse state', () => {
    const rows = flattenTree(buildTraceIndex(spans), new Set(['a']))
    expect(rows.map((row) => [row.span.id, row.childCount])).toEqual([
      ['root', 2],
      ['a', 1],
      ['b', 0],
    ])
  })

  it('hides descendants of a collapsed span', () => {
    expect(ids(['a'])).toEqual(['root', 'a', 'b'])
    expect(ids(['root'])).toEqual(['root'])
    const rows = flattenTree(buildTraceIndex(spans), new Set(['a']))
    expect(rows[1]).toMatchObject({ hasChildren: true, isExpanded: false })
  })

  it('treats a span with a missing parent as a root', () => {
    expect(ids([], [span('x', 5, 10, 'gone'), span('root', 0, 100)])).toEqual(['root', 'x'])
  })

  it('returns no rows for an empty trace', () => {
    expect(ids([], [])).toEqual([])
  })
})

describe('formatDuration', () => {
  it('keeps three significant digits', () => {
    expect(formatDuration(0)).toBe('0ms')
    expect(formatDuration(45.678)).toBe('45.7ms')
    expect(formatDuration(480)).toBe('480ms')
    expect(formatDuration(1234)).toBe('1.23s')
    expect(formatDuration(90_000)).toBe('1m 30s')
  })
})

describe('effectiveEndMs', () => {
  it('uses the end for finished spans and now for running spans', () => {
    expect(effectiveEndMs(span('a', 10, 50), 999)).toBe(50)
    expect(effectiveEndMs(span('a', 10, null), 200)).toBe(200)
    expect(effectiveEndMs(span('a', 10, null), 5)).toBe(10)
  })
})

describe('collapsedChildMidpoints', () => {
  it('returns the midpoint of each direct child only, in start order', () => {
    const index = buildTraceIndex([
      span('root', 0, 100),
      span('b', 60, 80, 'root'),
      span('a', 10, 30, 'root'),
      span('a1', 12, 14, 'a'),
    ])
    expect(collapsedChildMidpoints(index, 'root')).toEqual([20, 70])
    expect(collapsedChildMidpoints(index, 'a1')).toEqual([])
  })

  it('extends a running child to now', () => {
    const index = buildTraceIndex([span('root', 0, 100), span('a', 40, null, 'root')], 80)
    expect(collapsedChildMidpoints(index, 'root')).toEqual([60])
  })

  it('renders nothing above the cap', () => {
    const children = (count: number) =>
      Array.from({ length: count }, (_, i) => span(`c${i}`, i, i + 1, 'root'))
    const at = buildTraceIndex([span('root', 0, 1000), ...children(MAX_COLLAPSED_MARKS)])
    const over = buildTraceIndex([span('root', 0, 1000), ...children(MAX_COLLAPSED_MARKS + 1)])
    expect(collapsedChildMidpoints(at, 'root')).toHaveLength(MAX_COLLAPSED_MARKS)
    expect(collapsedChildMidpoints(over, 'root')).toEqual([])
  })
})

describe('getSpanBounds', () => {
  const scale = createTimeScale([0, 100], 400, 0)

  it('returns the fractions of a span inside the window', () => {
    expect(getSpanBounds(span('a', 25, 75), 0, scale)).toMatchObject({
      visibleStart: 0.25,
      visibleEnd: 0.75,
      isVisible: true,
    })
  })

  it('clamps a span that overflows either edge of the window', () => {
    expect(getSpanBounds(span('a', -50, 150), 0, scale)).toMatchObject({
      startFraction: -0.5,
      endFraction: 1.5,
      visibleStart: 0,
      visibleEnd: 1,
      isVisible: true,
    })
  })

  it('reports a span outside the window as not visible', () => {
    expect(getSpanBounds(span('a', 150, 200), 0, scale).isVisible).toBe(false)
    expect(getSpanBounds(span('a', -100, -50), 0, scale).isVisible).toBe(false)
  })

  it('extends a running span to now', () => {
    expect(getSpanBounds(span('a', 25, null), 50, scale).visibleEnd).toBe(0.5)
  })
})

describe('getTimingPlacement', () => {
  const base = { laneWidth: 400, labelPx: 44, gapPx: 6 }

  it('places the label after the bar when there is room', () => {
    expect(getTimingPlacement({ ...base, startPx: 50, endPx: 200 })).toBe('after')
  })

  it('fits exactly at the lane edge', () => {
    expect(getTimingPlacement({ ...base, startPx: 50, endPx: 350 })).toBe('after')
    expect(getTimingPlacement({ ...base, startPx: 50, endPx: 351 })).toBe('before')
  })

  it('flips to the left of the bar when the right side is full', () => {
    expect(getTimingPlacement({ ...base, startPx: 300, endPx: 395 })).toBe('before')
  })

  it('flips for a very short bar at the right edge', () => {
    expect(getTimingPlacement({ ...base, startPx: 392, endPx: 396 })).toBe('before')
  })

  it('goes inside a bar that spans the full lane', () => {
    expect(getTimingPlacement({ ...base, startPx: 0, endPx: 400 })).toBe('inside')
  })

  it('goes inside when neither side has room', () => {
    expect(getTimingPlacement({ ...base, startPx: 20, endPx: 390 })).toBe('inside')
  })

  it('fits before at exactly the label width', () => {
    expect(getTimingPlacement({ ...base, startPx: 50, endPx: 400 })).toBe('before')
    expect(getTimingPlacement({ ...base, startPx: 49, endPx: 400 })).toBe('inside')
  })
})

describe('ticks when zoomed', () => {
  it.each([
    [60_000, 61_000, '60.1s'],
    [3_600_000, 3_650_000, '3605s'],
  ] as const)('keeps adjacent ticks distinct when zoomed past %i ms', (start, end, nextLabel) => {
    const { ticks } = createTimeScale([start, end], 800, 0)
    expect(ticks[1].label).toBe(nextLabel)
    expect(new Set(ticks.map((tick) => tick.label)).size).toBe(ticks.length)
  })

  it.each([
    [59_500, 60_500, ['59.9s', '60s', '60.1s']],
    [3_575_000, 3_625_000, ['3595s', '3600s', '3605s']],
  ] as const)('keeps a single unit when crossing a boundary from %i ms', (start, end, labels) => {
    const { ticks } = createTimeScale([start, end], 800, 0)
    expect(ticks.slice(4, 7).map((tick) => tick.label)).toEqual(labels)
  })

  it('labels ticks as offsets from the trace start', () => {
    const { ticks } = createTimeScale([250, 650], 800, 100)
    expect(ticks.map((tick) => tick.label)).toEqual([
      '150ms',
      '200ms',
      '250ms',
      '300ms',
      '350ms',
      '400ms',
      '450ms',
      '500ms',
      '550ms',
    ])
    expect(ticks[0]).toMatchObject({ ms: 250, fraction: 0 })
    expect(ticks[1]).toMatchObject({ ms: 300, fraction: 0.125 })
  })
})

describe('clampWindow', () => {
  const bounds = [100, 1100] as const

  it('keeps the window inside bounds without changing its width', () => {
    expect(clampWindow([300, 500], bounds)).toEqual([300, 500])
    expect(clampWindow([0, 200], bounds)).toEqual([100, 300])
    expect(clampWindow([1000, 1200], bounds)).toEqual([900, 1100])
  })

  it('enforces a minimum width and a maximum of the full bounds', () => {
    expect(clampWindow([500, 501], bounds)).toEqual([500, 510])
    expect(clampWindow([1095, 1096], bounds)).toEqual([1090, 1100])
    expect(clampWindow([0, 5000], bounds)).toEqual([100, 1100])
  })

  it('returns an empty window for empty bounds', () => {
    expect(clampWindow([3, 9], [5, 5])).toEqual([5, 5])
  })
})

describe('resizeWindow', () => {
  const bounds = [100, 1100] as const

  it('moves one edge and keeps the other fixed', () => {
    expect(resizeWindow([300, 500], 'start', 250, bounds)).toEqual([250, 500])
    expect(resizeWindow([300, 500], 'end', 700, bounds)).toEqual([300, 700])
  })

  it('stops at the bounds', () => {
    expect(resizeWindow([300, 500], 'start', -50, bounds)).toEqual([100, 500])
    expect(resizeWindow([300, 500], 'end', 5000, bounds)).toEqual([300, 1100])
  })

  it('stops at the minimum width instead of crossing the other edge', () => {
    expect(resizeWindow([300, 500], 'start', 900, bounds)).toEqual([490, 500])
    expect(resizeWindow([300, 500], 'end', 100, bounds)).toEqual([300, 310])
  })
})

describe('computeMinimapRects', () => {
  const index = buildTraceIndex(
    [
      span('root', 0, 100),
      { ...span('a', 0, 50, 'root'), status: 'error' },
      span('a1', 20, 30, 'a'),
      span('c', 50, null, 'root'),
    ],
    100
  )

  it('draws one row per depth with runs merged by status', () => {
    const { rects, laneCount } = computeMinimapRects(index, 4, 8)
    expect(laneCount).toBe(3)
    expect(rects).toEqual([
      { lane: 0, x: 0, width: 4, status: 'ok' },
      { lane: 1, x: 0, width: 2, status: 'error' },
      { lane: 1, x: 2, width: 2, status: 'ok' },
      { lane: 2, x: 0, width: 2, status: 'ok' },
    ])
  })

  it('folds deeper spans into the last row and lets errors win', () => {
    const { rects, laneCount } = computeMinimapRects(index, 4, 2)
    expect(laneCount).toBe(2)
    expect(rects.filter((rect) => rect.lane === 1)).toEqual([
      { lane: 1, x: 0, width: 2, status: 'error' },
      { lane: 1, x: 2, width: 2, status: 'ok' },
    ])
  })

  it('returns nothing for an empty trace', () => {
    expect(computeMinimapRects(buildTraceIndex([]), 4, 8)).toEqual({ rects: [], laneCount: 0 })
  })
})

describe('formatAttributeValue', () => {
  it('formats primitives as text and objects as JSON', () => {
    expect(formatAttributeValue('GET')).toBe('GET')
    expect(formatAttributeValue(200)).toBe('200')
    expect(formatAttributeValue(false)).toBe('false')
    expect(formatAttributeValue(null)).toBe('null')
    expect(formatAttributeValue(undefined)).toBe('undefined')
    expect(formatAttributeValue({ rows: 3, tags: ['a'] })).toBe('{"rows":3,"tags":["a"]}')
  })
})

describe('collapse all', () => {
  const index = buildTraceIndex([
    span('root', 0, 100),
    span('a', 10, 50, 'root'),
    span('a1', 20, 30, 'a'),
    span('b', 60, 90, 'root'),
  ])

  it('collapses every span that has children', () => {
    expect([...toggleAllCollapsed(index, new Set())].sort()).toEqual(['a', 'root'])
    expect([...toggleAllCollapsed(index, new Set(['a']))].sort()).toEqual(['a', 'root'])
  })

  it('expands everything when all parents are already collapsed', () => {
    expect(areAllCollapsed(index, new Set(['root', 'a']))).toBe(true)
    expect(toggleAllCollapsed(index, new Set(['root', 'a', 'gone'])).size).toBe(0)
  })

  it('never reports a trace without parents as collapsed', () => {
    const flat = buildTraceIndex([span('x', 0, 10), span('y', 5, 15)])
    expect(areAllCollapsed(flat, new Set())).toBe(false)
    expect(toggleAllCollapsed(flat, new Set()).size).toBe(0)
  })
})
