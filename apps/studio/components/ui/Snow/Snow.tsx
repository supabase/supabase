import { useReducedMotion } from 'common'
import { useEffect, useRef } from 'react'
import { cn } from 'ui'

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
  settleFlake,
  SNOW_SPAWN_DURATION_MS,
  type Flake,
} from './Snow.utils'

/** Retina is plenty; a 3x phone would triple the fill cost for no visible gain. */
const MAX_DEVICE_PIXEL_RATIO = 2

/** Cap on the simulated step, so returning to a background tab does not teleport flakes. */
const MAX_FRAME_SECONDS = 1 / 20

interface SnowProps {
  className?: string
}

/**
 * Seasonal snowfall that settles into a drift along the bottom of the viewport.
 *
 * Deliberately modest about what it costs: one canvas rather than a DOM node
 * per flake, device pixel ratio capped, particle count scaled to the viewport,
 * paused while the tab is hidden, and it stops spawning after
 * `SNOW_SPAWN_DURATION_MS` so an open dashboard is not animating all day. The
 * final frame stays painted, which leaves the drift behind once the loop ends.
 *
 * Renders nothing under `prefers-reduced-motion`.
 */
export const Snow = ({ className }: SnowProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isReducedMotion = useReducedMotion()

  useEffect(() => {
    if (isReducedMotion) return

    const canvas = canvasRef.current
    if (canvas === null) return

    const ctx = canvas.getContext('2d')
    if (ctx === null) return

    const devicePixelRatio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO)
    const startedAt = performance.now()

    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let drift = new Float32Array(0)
    let frameId: number | null = null
    let lastFrameAt = startedAt

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#ffffff'

      for (const flake of flakes) {
        ctx.globalAlpha = flake.opacity
        ctx.beginPath()
        ctx.arc(getFlakeX(flake), flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (hasAnyDrift(drift)) {
        ctx.globalAlpha = 0.85
        ctx.beginPath()
        ctx.moveTo(0, height)
        for (let column = 0; column < drift.length; column++) {
          ctx.lineTo(column * DRIFT_COLUMN_WIDTH, height - drift[column])
        }
        ctx.lineTo(width, height - drift[drift.length - 1])
        ctx.lineTo(width, height)
        ctx.closePath()
        ctx.fill()
      }

      ctx.globalAlpha = 1
    }

    const step = (now: number) => {
      const deltaSeconds = Math.min((now - lastFrameAt) / 1000, MAX_FRAME_SECONDS)
      lastFrameAt = now

      const isStillSpawning = now - startedAt < SNOW_SPAWN_DURATION_MS
      let remaining = 0

      for (const flake of flakes) {
        advanceFlake(flake, deltaSeconds)
        const x = getFlakeX(flake)

        if (hasLanded(flake, height, getDriftHeight(drift, x))) {
          settleFlake(drift, x)
          // Past the spawn window, landed flakes are not replaced, so the
          // loop drains and stops on its own.
          if (!isStillSpawning) continue
          Object.assign(flake, createFlake(width, height, Math.random))
        }

        flakes[remaining] = flake
        remaining++
      }
      flakes.length = remaining

      draw()

      // Leaving the last frame painted is what keeps the drift on screen.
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

      drift = new Float32Array(getDriftColumnCount(width))
      flakes = Array.from({ length: getFlakeCount(width) }, () =>
        createFlake(width, height, Math.random, true)
      )
    }

    const handleResize = () => {
      stop()
      reset()
      start()
    }

    const handleVisibilityChange = () => {
      if (document.hidden) stop()
      else start()
    }

    reset()
    start()

    window.addEventListener('resize', handleResize)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stop()
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [isReducedMotion])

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
