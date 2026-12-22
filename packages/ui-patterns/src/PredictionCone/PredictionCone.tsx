'use client'

import { useMountEffect } from 'common'
import { Portal, Slot } from 'radix-ui'
import {
  createContext,
  use,
  useRef,
  type PointerEvent,
  type PropsWithChildren,
  type ReactElement,
  type RefCallback,
  type RefObject,
} from 'react'
import { cn } from 'ui'

export interface PredictionConeBox {
  left: number
  top: number
  bottom: number
}

export interface PredictionConeTargetOptions {
  source: DOMRect
  target: HTMLElement
}

export interface PredictionConeProps extends PropsWithChildren {
  getTargetBox?: (options: PredictionConeTargetOptions) => PredictionConeBox
}

export interface PredictionConeSourceProps {
  children: ReactElement
}

export interface PredictionConeAreaProps {
  className?: string
}

export interface PredictionConeDrawingProps {
  className?: string
}

interface Point {
  x: number
  y: number
}

interface ConePolygonOptions {
  pointer: Point
  source: DOMRect
  target: PredictionConeBox
}

interface PredictionConeState {
  onSourceEnter: (event: PointerEvent<HTMLElement>) => void
  onSourceMove: (event: PointerEvent<HTMLElement>) => void
  onConeMove: () => void
  onConeLeave: () => void
  coneElementRef: RefCallback<HTMLDivElement>
  drawingElementRef: RefCallback<SVGSVGElement>
  markerElementRef: RefCallback<HTMLSpanElement>
}

const PredictionConeContext = createContext<PredictionConeState | null>(null)

// the cone spans from the pointer to the target edge, minus the source row, so that row stays clickable
const getConePolygon = ({ pointer, source, target }: ConePolygonOptions): string => {
  const getSourceExit = (corner: Point, sourceEdge: number): Point => {
    const t = Math.min(
      (sourceEdge - pointer.y) / (corner.y - pointer.y),
      (source.right - pointer.x) / (corner.x - pointer.x)
    )
    return { x: pointer.x + (corner.x - pointer.x) * t, y: pointer.y + (corner.y - pointer.y) * t }
  }
  const targetTop = { x: target.left, y: target.top }
  const targetBottom = { x: target.left, y: target.bottom }
  const topExit = getSourceExit(targetTop, source.top)
  const bottomExit = getSourceExit(targetBottom, source.bottom)
  const points = [
    topExit,
    targetTop,
    targetBottom,
    bottomExit,
    ...(bottomExit.x < source.right ? [{ x: source.right, y: source.bottom }] : []),
    ...(topExit.x < source.right ? [{ x: source.right, y: source.top }] : []),
  ]
  return `polygon(${points.map(({ x, y }) => `${x}px ${y}px`).join(', ')})`
}

const usePredictionCone = (): PredictionConeState => {
  const state = use(PredictionConeContext)
  if (!state) throw new Error('PredictionCone parts must be inside PredictionCone')
  return state
}

export const PredictionCone = ({
  getTargetBox = ({ target }) => target.getBoundingClientRect(),
  children,
}: PredictionConeProps) => {
  const cone = useRef<HTMLDivElement | null>(null)
  const drawing = useRef<SVGSVGElement | null>(null)
  const marker = useRef<HTMLSpanElement | null>(null)
  const source = useRef<DOMRect | null>(null)
  const pointer = useRef<Point | null>(null)
  const showTimer = useRef(0)
  const idleTimer = useRef(0)

  const hideCone = () => {
    window.clearTimeout(showTimer.current)
    window.clearTimeout(idleTimer.current)
    showTimer.current = 0
    if (cone.current) cone.current.hidden = true
    drawing.current?.toggleAttribute('data-active', false)
  }
  const draw = () => {
    const target = marker.current?.parentElement
    if (!cone.current || !target || !source.current || !pointer.current) return
    const box = getTargetBox({ source: source.current, target })
    const { x, y } = pointer.current
    // the polygon needs the panel to the right of the row and level with the pointer, so other layouts get no cone
    if (box.left <= source.current.right || box.top >= y || box.bottom <= y) {
      hideCone()
      return
    }
    cone.current.style.clipPath = getConePolygon({
      pointer: pointer.current,
      source: source.current,
      target: box,
    })
    if (drawing.current) {
      const points = `${x},${y} ${box.left},${box.top} ${box.left},${box.bottom}`
      drawing.current.querySelector('polygon')?.setAttribute('points', points)
      drawing.current.toggleAttribute('data-shown', true)
    }
    if (!cone.current.hidden || showTimer.current) return
    // the cone waits before it takes the pointer, so a quick move down the list still opens the next row
    showTimer.current = window.setTimeout(() => {
      showTimer.current = 0
      if (cone.current) cone.current.hidden = false
      drawing.current?.toggleAttribute('data-active', true)
    }, 100)
  }
  // a new row starts its own wait, so a timer from the last row cannot show this cone early
  const onSourceEnter = (event: PointerEvent<HTMLElement>) => {
    source.current = event.currentTarget.getBoundingClientRect()
    hideCone()
  }
  const onSourceMove = (event: PointerEvent<HTMLElement>) => {
    window.clearTimeout(idleTimer.current)
    source.current ??= event.currentTarget.getBoundingClientRect()
    pointer.current = { x: event.clientX, y: event.clientY }
    draw()
  }
  const onConeMove = () => {
    window.clearTimeout(idleTimer.current)
    // a pointer that stops in the cone wants the row under it, so the cone hides
    idleTimer.current = window.setTimeout(hideCone, 300)
  }
  // a closing panel keeps its area for its exit animation, so a ref clears only its own node
  const getElementRef =
    <T extends Element>(ref: RefObject<T | null>) =>
    (node: T | null) => {
      if (!node) return
      ref.current = node
      draw()
      return () => {
        if (ref.current === node) ref.current = null
      }
    }

  // a scroll moves the rows and the panel, so the cone hides and reads the row box again
  useMountEffect(() => {
    const handleScroll = () => {
      source.current = null
      hideCone()
      drawing.current?.toggleAttribute('data-shown', false)
    }
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', handleScroll, { capture: true })
  })

  return (
    <PredictionConeContext
      value={{
        onSourceEnter,
        onSourceMove,
        onConeMove,
        onConeLeave: hideCone,
        coneElementRef: getElementRef(cone),
        drawingElementRef: getElementRef(drawing),
        markerElementRef: getElementRef(marker),
      }}
    >
      {children}
    </PredictionConeContext>
  )
}

export const PredictionConeSource = ({ children }: PredictionConeSourceProps) => {
  const { onSourceEnter, onSourceMove } = usePredictionCone()

  return (
    <Slot.Root onPointerEnter={onSourceEnter} onPointerMove={onSourceMove}>
      {children}
    </Slot.Root>
  )
}

// the marker makes the parent element the target. the portal keeps the cone in the target tree, so a menu counts the cone as its content
export const PredictionConeArea = ({ className }: PredictionConeAreaProps) => {
  const { coneElementRef, markerElementRef, onConeMove, onConeLeave } = usePredictionCone()

  return (
    <>
      <span ref={markerElementRef} hidden />
      <Portal.Root>
        <div
          ref={coneElementRef}
          hidden
          onPointerMove={onConeMove}
          onPointerLeave={onConeLeave}
          className={cn('fixed inset-0 z-50', className)}
        />
      </Portal.Root>
    </>
  )
}

export const PredictionConeDrawing = ({ className }: PredictionConeDrawingProps) => {
  const { drawingElementRef } = usePredictionCone()

  return (
    <Portal.Root>
      <svg
        ref={drawingElementRef}
        aria-hidden
        className={cn(
          'pointer-events-none fixed inset-0 z-50 h-dvh w-dvw not-data-shown:hidden',
          className
        )}
      >
        <polygon
          strokeWidth={1.5}
          strokeLinejoin="round"
          className="fill-brand/10 stroke-brand/40 in-data-active:fill-brand/25 in-data-active:stroke-brand"
        />
      </svg>
    </Portal.Root>
  )
}
