import { useReducedMotion } from 'common'
import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'
import { cn } from 'ui'

import {
  advanceFlake,
  createFlake,
  createLedge,
  DRIFT_COLUMN_WIDTH,
  findLandingLedge,
  getCornerInset,
  getFlakeCount,
  getFlakeX,
  GROUND_MAX_DRIFT,
  hasAnyDrift,
  moveLedge,
  settleOnLedge,
  SNOW_SPAWN_DURATION_MS,
  sortLedgesByHeight,
  type Flake,
  type Ledge,
} from './Snow.utils'

/** Retina is plenty; a 3x phone would triple the fill cost for no visible gain. */
const MAX_DEVICE_PIXEL_RATIO = 2

/** Cap on the simulated step, so returning to a background tab does not teleport flakes. */
const MAX_FRAME_SECONDS = 1 / 20

/** Measuring more element edges than this per frame is not worth the layout cost. */
const MAX_LEDGES = 16

/** Elements that opt in to collecting snow on their top edge. */
const DEFAULT_LEDGE_SELECTOR = '[data-snow-ledge]'

/**
 * Pure white is invisible against a light dashboard, so light mode falls back
 * to the blue-grey that snow actually reads as in daylight.
 */
const SNOW_PALETTES = {
  dark: { flake: '#FFFFFF', drift: '#EEF5FA', driftAlpha: 0.85 },
  light: { flake: '#7D9BB2', drift: '#BFD3E0', driftAlpha: 0.95 },
} as const

interface SnowProps {
  className?: string
  /** Overrides which elements collect snow on their top edge. */
  ledgeSelector?: string
}

/**
 * Seasonal snowfall that settles on the UI.
 *
 * Flakes collect on the bottom of the viewport and on the top edge of any
 * element matching `ledgeSelector`. Each ledge owns its drift, so scrolling
 * carries a drift along with its element rather than resetting it.
 *
 * Deliberately modest about what it costs: one canvas rather than a DOM node
 * per flake, device pixel ratio capped, particle count scaled to the viewport,
 * at most `MAX_LEDGES` elements measured, rects re-read once per frame and
 * only after a scroll, paused while the tab is hidden, and spawning stops
 * after `SNOW_SPAWN_DURATION_MS` so an open dashboard is not animating all day.
 * The final frame stays painted, which leaves the drifts behind.
 *
 * Renders nothing under `prefers-reduced-motion`.
 */
export const Snow = ({ className, ledgeSelector = DEFAULT_LEDGE_SELECTOR }: SnowProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isReducedMotion = useReducedMotion()
  const { resolvedTheme } = useTheme()
  const isDarkMode = resolvedTheme?.includes('dark') ?? false

  useEffect(() => {
    if (isReducedMotion) return

    const canvas = canvasRef.current
    if (canvas === null) return

    const ctx = canvas.getContext('2d')
    if (ctx === null) return

    const palette = isDarkMode ? SNOW_PALETTES.dark : SNOW_PALETTES.light
    const devicePixelRatio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO)
    const startedAt = performance.now()

    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let ground: Ledge = createLedge(0, 0, 0, GROUND_MAX_DRIFT)
    let tracked: { element: Element; ledge: Ledge }[] = []
    let ledges: Ledge[] = []
    let hasScrolled = false
    let frameId: number | null = null
    let lastFrameAt = startedAt

    const measureLedges = () => {
      const elements = Array.from(document.querySelectorAll(ledgeSelector)).slice(0, MAX_LEDGES)

      tracked = elements.flatMap((element) => {
        const rect = element.getBoundingClientRect()

        // Inset by the corner radius. Snow lying flat across a rounded corner
        // reads as floating, because there is no edge under its ends.
        const style = window.getComputedStyle(element)
        const leftInset = getCornerInset(style.borderTopLeftRadius, rect.width)
        const rightInset = getCornerInset(style.borderTopRightRadius, rect.width)
        const width = rect.width - leftInset - rightInset

        if (width < DRIFT_COLUMN_WIDTH) return []
        return [{ element, ledge: createLedge(rect.left + leftInset, rect.top, width) }]
      })

      ledges = sortLedgesByHeight([ground, ...tracked.map((entry) => entry.ledge)])
    }

    const refreshLedgePositions = () => {
      let hasResized = false

      for (const { element, ledge } of tracked) {
        const rect = element.getBoundingClientRect()
        if (Math.abs(rect.width - ledge.width) > 2) {
          hasResized = true
          break
        }
        moveLedge(ledge, rect.left, rect.top)
      }

      // A width change means the drift columns no longer line up; start over.
      if (hasResized) measureLedges()
      else sortLedgesByHeight(ledges)
    }

    const drawLedge = (ledge: Ledge) => {
      if (!hasAnyDrift(ledge)) return
      if (ledge.top < 0 || ledge.top > height + GROUND_MAX_DRIFT) return

      ctx.beginPath()
      ctx.moveTo(ledge.left, ledge.top)
      for (let column = 0; column < ledge.drift.length; column++) {
        ctx.lineTo(ledge.left + column * DRIFT_COLUMN_WIDTH, ledge.top - ledge.drift[column])
      }
      ctx.lineTo(ledge.left + ledge.width, ledge.top - ledge.drift[ledge.drift.length - 1])
      ctx.lineTo(ledge.left + ledge.width, ledge.top)
      ctx.closePath()
      ctx.fill()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      ctx.fillStyle = palette.flake
      for (const flake of flakes) {
        ctx.globalAlpha = flake.opacity
        ctx.beginPath()
        ctx.arc(getFlakeX(flake), flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = palette.driftAlpha
      ctx.fillStyle = palette.drift
      for (const ledge of ledges) drawLedge(ledge)

      ctx.globalAlpha = 1
    }

    const step = (now: number) => {
      const deltaSeconds = Math.min((now - lastFrameAt) / 1000, MAX_FRAME_SECONDS)
      lastFrameAt = now

      if (hasScrolled) {
        hasScrolled = false
        refreshLedgePositions()
      }

      const isStillSpawning = now - startedAt < SNOW_SPAWN_DURATION_MS
      let remaining = 0

      for (const flake of flakes) {
        const previousBottom = flake.y + flake.radius
        advanceFlake(flake, deltaSeconds)

        const x = getFlakeX(flake)
        const landing = findLandingLedge(ledges, x, previousBottom, flake.y + flake.radius)

        if (landing !== undefined) {
          settleOnLedge(landing, x)
          // Past the spawn window, landed flakes are not replaced, so the
          // loop drains and stops on its own.
          if (!isStillSpawning) continue
          Object.assign(flake, createFlake(width, height, Math.random))
        } else if (flake.y - flake.radius > height) {
          // Fell past everything, e.g. a ledge moved out from under it.
          if (!isStillSpawning) continue
          Object.assign(flake, createFlake(width, height, Math.random))
        }

        flakes[remaining] = flake
        remaining++
      }
      flakes.length = remaining

      draw()

      // Leaving the last frame painted is what keeps the drifts on screen.
      frameId = flakes.length > 0 ? requestAnimationFrame(step) : null
    }

    const start = () => {
      if (frameId !== null || flakes.length === 0) return
      lastFrameAt = performance.now()
      frameId = requestAnimationFrame(step)
    }

    const stop = () => {
      if (frameId === null) return
      cancelAnimationFrame(frameId)
      frameId = null
    }

    const reset = () => {
      width = window.innerWidth
      height = window.innerHeight

      canvas.width = Math.floor(width * devicePixelRatio)
      canvas.height = Math.floor(height * devicePixelRatio)
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)

      ground = createLedge(0, height, width, GROUND_MAX_DRIFT)
      measureLedges()

      flakes = Array.from({ length: getFlakeCount(width) }, () =>
        createFlake(width, height, Math.random, true)
      )
    }

    const handleResize = () => {
      stop()
      reset()
      start()
    }

    const handleScroll = () => {
      hasScrolled = true
    }

    const handleVisibilityChange = () => {
      if (document.hidden) stop()
      else start()
    }

    reset()
    start()

    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stop()
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleScroll, { capture: true })
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [isReducedMotion, isDarkMode, ledgeSelector])

  if (isReducedMotion) return null

  return (
    // aria-hidden sits on the wrapper: a bare <canvas> counts as focusable, and
    // hiding a focusable element from assistive tech is an a11y error.
    <div aria-hidden className={cn('pointer-events-none fixed inset-0 z-10', className)}>
      {/* eslint-disable-next-line jsx-a11y/control-has-associated-label -- Decorative canvas; the wrapper is aria-hidden so it is not exposed at all. */}
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}
