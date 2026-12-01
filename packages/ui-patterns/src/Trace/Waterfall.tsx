'use client'

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentProps, CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { cn } from 'ui'

import { useTrace, useView } from './Trace'
import type { TimeScale, TimeWindow, WaterfallProps } from './types'
import { createTimeScale, formatDuration } from './utils'

export const LIVE_GROWTH_TRANSITION =
  'transition-[left,right,width] duration-300 ease-linear motion-reduce:transition-none'

const DEFAULT_MIN_TREE_WIDTH = 140
const MIN_LANE_WIDTH = 120
const RESIZE_STEP = 16
const PAN_THRESHOLD_PX = 4
const WHEEL_ZOOM_SENSITIVITY = 0.002
const WHEEL_ZOOM_MAX_STEP = 0.6

const WaterfallContext = createContext<TimeScale | null>(null)

export function useWaterfallScale(): TimeScale {
  const value = use(WaterfallContext)
  if (!value) throw new Error('Trace parts must be rendered inside Trace.Waterfall')
  return value
}

// Holds the pointer's lane coordinate, not a time: a time captured here would be re-projected by
// whichever scale is current at render, so panning or a growing live window would slide the
// scrubber away from the cursor that placed it.
const HoverContext = createContext<number | null>(null)

function useHoverX(): number | null {
  return use(HoverContext)
}

export function Waterfall({
  treeWidth: initialTreeWidth = 320,
  minTreeWidth = DEFAULT_MIN_TREE_WIDTH,
  className,
  style,
  minimap,
  children,
  ...props
}: WaterfallProps) {
  const { bounds } = useTrace()
  const { window, setWindow } = useView()
  const [element, setElement] = useState<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [treeWidth, setTreeWidth] = useState(initialTreeWidth)
  const [hoverX, setHoverX] = useState<number | null>(null)
  const panRef = useRef<{ originX: number; originWindow: TimeWindow; dragging: boolean } | null>(
    null
  )
  const ref = useCallback((node: HTMLDivElement | null) => setElement(node), [])

  useEffect(() => {
    if (!element) return
    const measure = () => {
      const rect = element.getBoundingClientRect()
      setWidth(rect.width)
      setHeight(rect.height)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])

  const maxTreeWidth = width > 0 ? Math.max(minTreeWidth, width - MIN_LANE_WIDTH) : treeWidth
  const clampTreeWidth = useCallback(
    (value: number) => Math.min(Math.max(value, minTreeWidth), maxTreeWidth),
    [minTreeWidth, maxTreeWidth]
  )
  const clampedTreeWidth = clampTreeWidth(treeWidth)

  const [start, end] = window
  const origin = bounds[0]
  const scale = useMemo(
    () => createTimeScale([start, end], Math.max(0, width - clampedTreeWidth), origin),
    [start, end, width, clampedTreeWidth, origin]
  )

  const resizeTo = useCallback(
    (clientX: number) => {
      if (!element) return
      setTreeWidth(clampTreeWidth(clientX - element.getBoundingClientRect().left))
    },
    [element, clampTreeWidth]
  )

  // Clamps before applying the delta as well as after: a stored width can fall outside the range
  // when the container shrinks, and stepping from the raw value would move nothing on screen
  // until it climbed back into range.
  const nudge = useCallback(
    (delta: number) => setTreeWidth((current) => clampTreeWidth(clampTreeWidth(current) + delta)),
    [clampTreeWidth]
  )

  const laneXOf = useCallback(
    (clientX: number) =>
      element ? clientX - element.getBoundingClientRect().left - clampedTreeWidth : null,
    [element, clampedTreeWidth]
  )

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return
      const target = event.target as HTMLElement
      if (target.closest('button, [role="slider"], [data-trace-tree-resize]')) return
      const laneX = laneXOf(event.clientX)
      if (laneX === null || laneX < 0 || laneX > scale.width) return
      panRef.current = { originX: event.clientX, originWindow: window, dragging: false }
    },
    [laneXOf, scale.width, window]
  )

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const laneX = laneXOf(event.clientX)
      setHoverX(laneX !== null && laneX >= 0 && laneX <= scale.width ? laneX : null)

      const pan = panRef.current
      if (!pan || event.buttons !== 1) return
      const deltaX = event.clientX - pan.originX
      if (!pan.dragging) {
        if (Math.abs(deltaX) < PAN_THRESHOLD_PX) return
        pan.dragging = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      const originDuration = pan.originWindow[1] - pan.originWindow[0]
      const deltaMs = scale.width > 0 ? (-deltaX / scale.width) * originDuration : 0
      setWindow(pan.originWindow[0] + deltaMs, pan.originWindow[1] + deltaMs)
    },
    [laneXOf, scale.width, setWindow]
  )

  const handlePointerUp = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (panRef.current?.dragging) event.currentTarget.releasePointerCapture(event.pointerId)
  }, [])

  const clearHover = useCallback(() => setHoverX(null), [])

  const handleClickCapture = useCallback((event: MouseEvent<HTMLDivElement>) => {
    if (!panRef.current?.dragging) return
    event.stopPropagation()
    panRef.current = null
  }, [])

  useEffect(() => {
    if (!element) return
    let rafId: number | null = null
    let accumulatedDeltaY = 0
    let lastClientX = 0

    const applyZoom = () => {
      rafId = null
      const laneX = lastClientX - element.getBoundingClientRect().left - clampedTreeWidth
      if (laneX < 0 || laneX > scale.width || scale.width <= 0) {
        accumulatedDeltaY = 0
        return
      }
      const anchorMs = scale.toMs(laneX)
      const magnitude = Math.min(
        Math.abs(accumulatedDeltaY) * WHEEL_ZOOM_SENSITIVITY,
        WHEEL_ZOOM_MAX_STEP
      )
      const factor = accumulatedDeltaY > 0 ? 1 + magnitude : 1 / (1 + magnitude)
      setWindow(
        anchorMs - (anchorMs - window[0]) * factor,
        anchorMs + (window[1] - anchorMs) * factor
      )
      accumulatedDeltaY = 0
    }

    const handleWheel = (event: globalThis.WheelEvent) => {
      const laneX = event.clientX - element.getBoundingClientRect().left - clampedTreeWidth
      if (laneX < 0 || laneX > scale.width || scale.width <= 0) return
      event.preventDefault()
      accumulatedDeltaY += event.deltaY
      lastClientX = event.clientX
      if (rafId === null) rafId = requestAnimationFrame(applyZoom)
    }

    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      element.removeEventListener('wheel', handleWheel)
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [element, clampedTreeWidth, scale, setWindow, window])

  return (
    <WaterfallContext.Provider value={scale}>
      <HoverContext.Provider value={hoverX}>
        <div
          data-trace-waterfall
          className={cn(
            'isolate flex min-h-0 flex-col overflow-hidden bg-surface-100 text-sm text-foreground',
            className
          )}
          style={
            {
              '--trace-tree-width': `${clampedTreeWidth}px`,
              '--trace-ruler-height': '24px',
              '--trace-waterfall-height': `${height}px`,
              ...style,
            } as CSSProperties
          }
          {...props}
        >
          {minimap}
          <div
            ref={ref}
            className="relative flex min-h-0 flex-1 select-none flex-col"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={clearHover}
            onClickCapture={handleClickCapture}
          >
            {children}
            <TreeResizeHandle
              width={clampedTreeWidth}
              min={minTreeWidth}
              max={maxTreeWidth}
              onResize={resizeTo}
              onNudge={nudge}
            />
          </div>
        </div>
      </HoverContext.Provider>
    </WaterfallContext.Provider>
  )
}

function TreeResizeHandle({
  width,
  min,
  max,
  onResize,
  onNudge,
}: {
  width: number
  min: number
  max: number
  onResize: (clientX: number) => void
  onNudge: (delta: number) => void
}) {
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.buttons !== 1) return
    onResize(event.clientX)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') onNudge(-RESIZE_STEP)
    else if (event.key === 'ArrowRight') onNudge(RESIZE_STEP)
    else if (event.key === 'Home') onNudge(min - width)
    else if (event.key === 'End') onNudge(max - width)
    else return
    event.preventDefault()
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize span column"
      aria-valuenow={Math.round(width)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      data-trace-tree-resize
      className="group absolute inset-y-0 left-(--trace-tree-width) z-10 flex w-2.5 -translate-x-1/2 cursor-col-resize touch-none select-none items-stretch justify-center focus:outline-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
    >
      <div
        aria-hidden
        className="w-px bg-border transition-colors group-hover:bg-foreground-muted group-focus-visible:bg-foreground-muted group-active:bg-foreground-muted"
      />
    </div>
  )
}

export function Ruler({ className, children, ...props }: ComponentProps<'div'>) {
  const scale = useWaterfallScale()
  const { isZoomed } = useView()

  return (
    <div
      data-trace-ruler
      className={cn(
        'flex h-(--trace-ruler-height) shrink-0 border-b border-default bg-surface-200',
        className
      )}
      {...props}
    >
      <div
        data-trace-ruler-label
        className="flex w-(--trace-tree-width) shrink-0 select-none items-center justify-between pl-4 pr-3"
      >
        <span className="text-[10px] uppercase tracking-wider text-foreground-muted">Span</span>
        <div data-trace-controls className="flex shrink-0 flex-nowrap items-center gap-0.5">
          {children}
        </div>
      </div>
      <div aria-hidden className="relative min-w-0 flex-1 select-none overflow-hidden">
        {scale.minorTicks.map((fraction, i) => (
          <div
            key={i}
            className={cn(
              'absolute bottom-0 h-1/2 border-l border-muted',
              !isZoomed && LIVE_GROWTH_TRANSITION
            )}
            style={{ left: `${fraction * 100}%` }}
          />
        ))}
        {scale.ticks.map((tick) => (
          <div
            key={tick.ms}
            data-trace-tick
            className={cn('absolute inset-y-0', !isZoomed && LIVE_GROWTH_TRANSITION)}
            style={{ left: `${tick.fraction * 100}%` }}
          >
            {tick.fraction > 0 && (
              <span className="absolute bottom-0 h-1/2 border-l border-muted" />
            )}
            <span className="absolute left-2 top-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-xs tabular-nums text-foreground-muted">
              {tick.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Grid({ className, ...props }: ComponentProps<'div'>) {
  const scale = useWaterfallScale()
  const { isZoomed } = useView()

  return (
    <div data-trace-grid-anchor className="relative z-0 h-0 shrink-0">
      <div
        aria-hidden
        data-trace-grid
        className={cn(
          'pointer-events-none absolute left-(--trace-tree-width) right-0 top-0 h-(--trace-waterfall-height) overflow-hidden',
          className
        )}
        {...props}
      >
        {scale.ticks.map((tick) =>
          tick.fraction > 0 ? (
            <div
              key={tick.ms}
              data-trace-gridline
              className={cn(
                'absolute inset-y-0 border-l border-muted',
                !isZoomed && LIVE_GROWTH_TRANSITION
              )}
              style={{ left: `${tick.fraction * 100}%` }}
            />
          ) : null
        )}
      </div>
    </div>
  )
}

export function Cursor({ className, ...props }: ComponentProps<'div'>) {
  const scale = useWaterfallScale()
  const { isLive, nowMs } = useTrace()
  const { isZoomed } = useView()
  const fraction = scale.toFraction(nowMs)
  if (!isLive || fraction < 0 || fraction > 1) return null

  return (
    <div data-trace-cursor-anchor className="relative z-10 h-0 shrink-0">
      <div
        aria-hidden
        data-trace-cursor-track
        className={cn(
          'pointer-events-none absolute left-(--trace-tree-width) right-0 top-[calc(var(--trace-ruler-height)*-1)] h-(--trace-waterfall-height) overflow-hidden',
          className
        )}
        {...props}
      >
        <div
          data-trace-cursor
          className={cn(
            'absolute inset-y-0 border-l border-brand',
            !isZoomed && LIVE_GROWTH_TRANSITION
          )}
          style={{ left: `${fraction * 100}%` }}
        >
          <span className="absolute -left-[0.5px] top-(--trace-ruler-height) size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand" />
        </div>
      </div>
    </div>
  )
}

export function Scrubber({ className, ...props }: ComponentProps<'div'>) {
  const scale = useWaterfallScale()
  const { bounds } = useTrace()
  const hoverX = useHoverX()
  if (hoverX === null || scale.width <= 0) return null
  // The stored coordinate can fall outside the lane after a tree or container resize.
  const fraction = hoverX / scale.width
  if (fraction < 0 || fraction > 1) return null
  const hoverMs = scale.toMs(hoverX)

  return (
    <div data-trace-scrubber-anchor className="relative z-10 h-0 shrink-0">
      <div
        aria-hidden
        data-trace-scrubber-track
        className={cn(
          'pointer-events-none absolute left-(--trace-tree-width) right-0 top-[calc(var(--trace-ruler-height)*-1)] h-(--trace-waterfall-height) overflow-hidden',
          className
        )}
        {...props}
      >
        <div
          data-trace-scrubber
          className="absolute inset-y-0 w-px bg-foreground-muted/40"
          style={{ left: `${fraction * 100}%` }}
        >
          <span className="absolute left-1.5 top-[calc(var(--trace-ruler-height)/2)] -translate-y-1/2 whitespace-nowrap rounded-xs border border-default bg-surface-100 px-1 py-0.5 font-mono text-[10px] tabular-nums text-foreground-light">
            {formatDuration(hoverMs - bounds[0])}
          </span>
        </div>
      </div>
    </div>
  )
}
