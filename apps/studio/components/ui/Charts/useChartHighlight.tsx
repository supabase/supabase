import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import type { CategoricalChartState } from 'recharts/types/chart/types'

import { getNextChartTimestamp, toChartTimestamp } from './Charts.utils'

type Coordinate = string | number
type Point = { label: string; coordinate?: Coordinate; atEnd?: boolean }
type Pixel = { x: number; y: number; fixed?: boolean }
type ChartHighlightMouseEvent = {
  activeLabel?: string
  coordinates?: Coordinate
  chartX?: number
  chartY?: number
  atEnd?: boolean
  nextLabel?: string
  nextCoordinate?: Coordinate
}

export interface ChartHighlight {
  left: string | undefined
  right: string | undefined
  coordinates: { left?: Coordinate; right?: Coordinate }
  isSelecting: boolean
  popoverPosition: Pixel | null
  handleMouseDown: (e: ChartHighlightMouseEvent) => void
  handleChartMouseDown: (
    state: CategoricalChartState,
    event: ReactMouseEvent<HTMLElement>,
    plot: CategoricalChartState | undefined
  ) => void
  handleMouseMove: (e: ChartHighlightMouseEvent) => void
  handleMouseUp: (e: { chartX?: number; chartY?: number }) => void
  clearHighlight: () => void
}

const time = (label: string) => new Date(toChartTimestamp(label)).getTime()

export function useChartHighlight({
  startDate,
  endDate,
}: { startDate?: string; endDate?: string } = {}): ChartHighlight {
  const [range, setRange] = useState<{ left: Point; right: Point }>()
  const [popoverPosition, setPopoverPosition] = useState<Pixel | null>(null)
  const drag = useRef<{
    anchor: Point
    focus: Point
    next?: Point
    pixel?: Pixel
    controller?: AbortController
  } | null>(null)

  useEffect(() => () => drag.current?.controller?.abort(), [])

  const clearHighlight = () => {
    drag.current?.controller?.abort()
    drag.current = null
    setRange(undefined)
    setPopoverPosition(null)
  }

  // Refresh can advance the report while the keyboard menu is still open.
  useEffect(() => {
    if (!range || !popoverPosition) return
    if (
      (startDate && time(range.right.label) <= time(startDate)) ||
      (endDate && time(range.left.label) >= time(endDate))
    ) {
      setRange(undefined)
      setPopoverPosition(null)
    }
  }, [range, popoverPosition, startDate, endDate])

  const handleMouseDown = (e: ChartHighlightMouseEvent) => {
    clearHighlight()
    if (!e.activeLabel) return
    const anchor = { label: e.activeLabel, coordinate: e.coordinates, atEnd: e.atEnd }
    const next =
      endDate && (!e.nextLabel || time(e.nextLabel) > time(endDate)) ? endDate : e.nextLabel
    drag.current = {
      anchor,
      focus: anchor,
      next: next ? { label: next, coordinate: e.nextCoordinate } : undefined,
      pixel: e.chartX != null && e.chartY != null ? { x: e.chartX, y: e.chartY } : undefined,
    }
    setRange({ left: anchor, right: anchor })
  }

  const move = (point: Point) => {
    const current = drag.current
    if (!current || (current.focus.label === point.label && current.focus.atEnd === point.atEnd))
      return
    current.focus = point
    const { anchor } = current
    setRange(
      time(point.label) < time(anchor.label)
        ? { left: point, right: anchor }
        : { left: anchor, right: point }
    )
  }

  const finish = (pixel?: Pixel) => {
    const current = drag.current
    if (!current) return
    current.controller?.abort()
    drag.current = null
    if (current.anchor.label === current.focus.label && current.next) {
      setRange({ left: current.anchor, right: current.next })
    }
    setPopoverPosition(pixel ?? current.pixel ?? null)
  }

  const handleChartMouseDown: ChartHighlight['handleChartMouseDown'] = (state, event, plot) => {
    const ticks = plot?.tooltipTicks
    if (!ticks?.length || (event.button != null && event.button !== 0)) return
    const last = ticks.length - 1
    const element = event.currentTarget
    const rect = element?.getBoundingClientRect()
    const scale = rect?.width && element.offsetWidth ? element.offsetWidth / rect.width : 1
    const x = (clientX: number) => (clientX - rect.left) * scale
    // Recharts stops reporting active ticks outside the plot. Keep the original axis
    // for the whole drag, including a release that skips the last mousemove.
    const firstX = ticks[0].coordinate
    const lastX = ticks[last].coordinate
    const snap = Math.min(8, (lastX - firstX) / 4)
    const indexAt = (px: number) => {
      if (px <= firstX + snap) return 0
      if (px >= lastX - snap) return last
      let low = 0
      let high = last
      while (low < high) {
        const mid = Math.floor((low + high) / 2)
        if (px <= (ticks[mid].coordinate + ticks[mid + 1].coordinate) / 2) high = mid
        else low = mid + 1
      }
      return low
    }
    // Recharts passes a Touch rather than a mouse event on touchstart.
    const mouse = event.button === 0
    const px = mouse ? x(event.clientX) : state?.chartX
    if (px == null) return
    const index = indexAt(px)
    if (ticks[index].value == null) return
    const coordinate = ticks[index].value
    const next = getNextChartTimestamp(coordinate, ticks[index - 1]?.value, ticks[index + 1]?.value)
    handleMouseDown({
      activeLabel: String(coordinate),
      coordinates: coordinate,
      chartX: px,
      atEnd: px >= lastX - snap,
      chartY: mouse ? event.clientY - rect.top : state?.chartY,
      nextLabel: next?.toString(),
      nextCoordinate: ticks[index + 1]?.value,
    })
    if (!mouse || !drag.current) return
    event.preventDefault()
    const controller = new AbortController()
    drag.current.controller = controller
    const options = { signal: controller.signal, capture: true }
    const track = (e: MouseEvent) => {
      const px = x(e.clientX)
      const i = indexAt(px)
      move({ label: String(ticks[i].value), coordinate: ticks[i].value, atEnd: px >= lastX - snap })
    }
    window.addEventListener('mousemove', track, options)
    window.addEventListener(
      'mouseup',
      (e) => {
        if (e.button !== 0) return
        track(e)
        // The menu trigger lives outside the plot. Use viewport coordinates so
        // chart headers and padding don't offset it from the release point.
        const top = plot?.offset?.top ?? 0
        const bottom = top + (plot?.offset?.height ?? rect.height * scale)
        finish({
          x: Math.max(rect.left + firstX / scale, Math.min(e.clientX, rect.left + lastX / scale)),
          y: Math.max(rect.top + top / scale, Math.min(e.clientY, rect.top + bottom / scale)),
          fixed: true,
        })
      },
      options
    )
    window.addEventListener('blur', clearHighlight, { signal: controller.signal })
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') clearHighlight()
      },
      options
    )
  }

  const left = range?.left.label
  const right = range?.right.label
  return {
    left: left && startDate && time(left) < time(startDate) ? startDate : left,
    right: range?.right.atEnd && left !== right && endDate ? endDate : right,
    coordinates: { left: range?.left.coordinate, right: range?.right.coordinate },
    isSelecting: !!range && !popoverPosition,
    popoverPosition,
    handleMouseDown,
    handleChartMouseDown,
    handleMouseMove: (e) => {
      if (!drag.current?.controller && e.activeLabel)
        move({ label: e.activeLabel, coordinate: e.coordinates, atEnd: e.atEnd })
    },
    handleMouseUp: (e) => {
      if (!drag.current?.controller)
        finish(e?.chartX != null && e?.chartY != null ? { x: e.chartX, y: e.chartY } : undefined)
    },
    clearHighlight,
  }
}
