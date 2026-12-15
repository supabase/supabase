'use client'

import type { ComponentProps, KeyboardEvent, PointerEvent } from 'react'
import { useMemo, useRef } from 'react'
import { cn } from 'ui'

import { useTrace, useView } from './Trace'
import type { TimeWindow } from './types'
import {
  clampWindow,
  computeMinimapRects,
  formatDuration,
  MINIMAP_COLUMNS,
  resizeWindow,
  STATUS_TEXT,
} from './utils'

const HEIGHT = 47
const MIN_LANE = 2
const MAX_LANE = 7
const MIN_GAP = 0.5
const MAX_GAP = 1.5
const EDGE_PX = 8
// A pointer landing exactly on the container's own boundary pixel misses the element
// entirely, making a flush-to-the-edge brush effectively ungrabbable at full zoom.
// Shifts only the rendered edges inward; hit-testing math is untouched.
const EDGE_INSET_PX = 4
// The inset costs the brush `EDGE_INSET_PX` a side, which at the minimum window leaves nothing
// to grab: 1% of a 500px strip is 5px, less than the 8px taken. Floor the rendered width so both
// handles stay visible, and pull the brush back inside the strip when that floor makes it wider
// than the window it represents.
const MIN_BRUSH_PX = 20
const KEY_STEP = 0.1
// Below this, a press outside the brush is a click rather than a selection, and recenters the
// window the way it always has. Without it, a stray click would select a zero-width range that
// `clampWindow` then widens to its minimum — an accidental zoom to 1% of the trace.
const SELECT_THRESHOLD_PX = 4

interface Drag {
  /** `select` draws a new window from `originWindow[0]`, which holds the pressed instant. */
  mode: 'move' | 'start' | 'end' | 'select'
  originX: number
  originWindow: TimeWindow
  width: number
  dragged: boolean
}

export function Minimap({ className, ...props }: ComponentProps<'div'>) {
  const index = useTrace()
  const { window, setWindow } = useView()
  const drag = useRef<Drag | null>(null)
  const [boundsStart, boundsEnd] = index.bounds
  const duration = boundsEnd - boundsStart

  const { rects, laneCount } = useMemo(
    () => computeMinimapRects(index, MINIMAP_COLUMNS, Math.floor(HEIGHT / MIN_LANE)),
    [index]
  )
  const lanePitch = Math.min(MAX_LANE, Math.max(MIN_LANE, HEIGHT / Math.max(1, laneCount)))
  const laneGap = Math.min(MAX_GAP, Math.max(MIN_GAP, lanePitch * 0.2))
  const offsetY = Math.max(0, (HEIGHT - laneCount * lanePitch) / 2)

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !(duration > 0)) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const ms = boundsStart + (x / rect.width) * duration
    const toPx = (value: number) => ((value - boundsStart) / duration) * rect.width
    const edgeZone = Math.min(EDGE_PX, (toPx(window[1]) - toPx(window[0])) / 3)
    const startDistance = Math.abs(x - toPx(window[0]))
    const endDistance = Math.abs(x - toPx(window[1]))

    let mode: Drag['mode'] = 'move'
    let originWindow = window
    if (Math.min(startDistance, endDistance) <= edgeZone) {
      mode = startDistance <= endDistance ? 'start' : 'end'
    } else if (ms < window[0] || ms > window[1]) {
      // Anchor the selection here, but leave the window alone until the pointer actually moves,
      // so a click still recentres on release.
      mode = 'select'
      originWindow = [ms, ms]
    }

    drag.current = {
      mode,
      originX: event.clientX,
      originWindow,
      width: rect.width,
      dragged: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state) return
    const deltaX = event.clientX - state.originX
    const deltaMs = (deltaX / state.width) * duration
    const [start, end] = state.originWindow

    if (state.mode === 'select') {
      if (!state.dragged && Math.abs(deltaX) < SELECT_THRESHOLD_PX) return
      state.dragged = true
      // Reads the pointer against the current bounds rather than stepping from the anchor by a
      // delta: the anchor was taken under the duration at press time, so on a live trace a
      // delta scaled by the grown duration would land short of the pointer.
      const rect = event.currentTarget.getBoundingClientRect()
      const pointerMs = boundsStart + ((event.clientX - rect.left) / rect.width) * duration
      const anchor = start
      const next = clampWindow(
        [Math.min(anchor, pointerMs), Math.max(anchor, pointerMs)],
        index.bounds
      )
      setWindow(next[0], next[1])
      return
    }

    state.dragged = true
    if (state.mode === 'move') {
      setWindow(start + deltaMs, end + deltaMs)
      return
    }
    const edgeMs = (state.mode === 'start' ? start : end) + deltaMs
    const next = resizeWindow(state.originWindow, state.mode, edgeMs, index.bounds)
    setWindow(next[0], next[1])
  }

  const endDrag = () => {
    const state = drag.current
    drag.current = null
    // A press outside the brush that never became a selection recentres instead.
    if (!state || state.mode !== 'select' || state.dragged) return
    const half = (window[1] - window[0]) / 2
    const next = clampWindow(
      [state.originWindow[0] - half, state.originWindow[0] + half],
      index.bounds
    )
    setWindow(next[0], next[1])
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const step = (event.key === 'ArrowRight' ? 1 : -1) * (window[1] - window[0]) * KEY_STEP
    if (event.shiftKey) {
      const next = resizeWindow(window, 'end', window[1] + step, index.bounds)
      setWindow(next[0], next[1])
    } else {
      setWindow(window[0] + step, window[1] + step)
    }
  }

  const left = duration > 0 ? ((window[0] - boundsStart) / duration) * 100 : 0
  const widthPercent = duration > 0 ? ((window[1] - window[0]) / duration) * 100 : 100
  const brushWidth = `max(${MIN_BRUSH_PX}px, calc(${widthPercent}% - ${EDGE_INSET_PX * 2}px))`
  const brushLeft = `min(calc(${left}% + ${EDGE_INSET_PX}px), calc(100% - ${brushWidth} - ${EDGE_INSET_PX}px))`
  const dimRight = `calc(100% - ${brushLeft} - ${brushWidth})`

  return (
    <div
      data-trace-minimap
      className={cn(
        'relative h-12 shrink-0 overflow-hidden border-b border-default bg-surface-200',
        className
      )}
      {...props}
    >
      <div
        className="relative h-full cursor-crosshair touch-none select-none px-2"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <svg
          aria-hidden
          className="absolute left-1 top-0 h-full w-[calc(100%-8px)]"
          viewBox={`0 0 ${MINIMAP_COLUMNS} ${HEIGHT}`}
          preserveAspectRatio="none"
        >
          {rects.map(({ lane, x, width, status }) => (
            <rect
              key={`${lane}-${x}`}
              x={x}
              y={offsetY + lane * lanePitch + laneGap / 2}
              width={width}
              height={lanePitch - laneGap}
              className={cn('fill-current opacity-70', STATUS_TEXT[status])}
            />
          ))}
        </svg>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 bg-surface-100/60"
          style={{ width: brushLeft }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 bg-surface-100/60"
          style={{ width: dimRight }}
        />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Visible time window"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={window[0] - boundsStart}
          aria-valuetext={`${formatDuration(window[0] - boundsStart)} to ${formatDuration(window[1] - boundsStart)}`}
          data-trace-brush
          className="absolute top-1 bottom-1 cursor-grab rounded-xs bg-foreground/5 outline-none ring-1 ring-inset ring-foreground-muted focus-visible:ring-foreground active:cursor-grabbing active:bg-foreground/10"
          style={{ left: brushLeft, width: brushWidth }}
          onKeyDown={handleKeyDown}
        >
          <div aria-hidden className="absolute inset-y-0 -left-1 w-2 cursor-ew-resize">
            <span className="absolute inset-y-[25%] left-[3px] w-0.5 bg-foreground" />
          </div>
          <div aria-hidden className="absolute inset-y-0 -right-1 w-2 cursor-ew-resize">
            <span className="absolute inset-y-[25%] right-[3px] w-0.5 bg-foreground" />
          </div>
        </div>
      </div>
    </div>
  )
}
