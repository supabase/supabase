import { LOCAL_STORAGE_KEYS } from 'common'
import { useTheme } from 'next-themes'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from 'ui'

import { DARK_PALETTE, drawGame, LIGHT_PALETTE } from './SupaSantaGame.draw'
import {
  advance,
  createGameState,
  createRunningGameState,
  getDisplayScore,
  jump,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type GameStatus,
} from './SupaSantaGame.utils'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'

const MAX_DEVICE_PIXEL_RATIO = 2
const MAX_FRAME_SECONDS = 1 / 20

const ACTION_KEYS = new Set([' ', 'ArrowUp', 'Enter'])

/**
 * An endless runner for the 404 page, in the tradition of the browser's own
 * offline dinosaur.
 *
 * Drawn procedurally onto one canvas, so there are no sprite assets to fetch
 * and nothing to wait for. The score ticks through a DOM ref rather than React
 * state, which keeps a 60fps loop from forcing 60 re-renders a second.
 */
export const SupaSantaGame = () => {
  const { resolvedTheme } = useTheme()
  const isDarkMode = resolvedTheme?.includes('dark') ?? false

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const scoreRef = useRef<HTMLSpanElement>(null)
  const stateRef = useRef(createGameState())

  const [status, setStatus] = useState<GameStatus>('ready')
  const [finalScore, setFinalScore] = useState(0)
  const [highScore, setHighScore] = useLocalStorageQuery<number>(
    LOCAL_STORAGE_KEYS.HOLIDAY_GAME_HIGH_SCORE,
    0
  )
  const highScoreRef = useRef(highScore)
  highScoreRef.current = highScore

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const scale = canvas.width / WORLD_WIDTH || 1
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    drawGame(ctx, stateRef.current, isDarkMode ? DARK_PALETTE : LIGHT_PALETTE)
  }, [isDarkMode])

  // The game mounts in response to a click on a separate button, so move focus
  // here or the keyboard controls do nothing until the canvas is clicked.
  useEffect(() => {
    containerRef.current?.focus()
  }, [])

  // Keep the backing store matched to the rendered size, and redraw on theme change.
  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null) return

    const devicePixelRatio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO)

    const resize = () => {
      const width = canvas.clientWidth
      if (width === 0) return

      canvas.width = Math.floor(width * devicePixelRatio)
      canvas.height = Math.floor((width / WORLD_WIDTH) * WORLD_HEIGHT * devicePixelRatio)
      renderFrame()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    return () => observer.disconnect()
  }, [renderFrame])

  // The animation loop only exists while a run is in progress.
  useEffect(() => {
    if (status !== 'running') return

    let frameId: number | null = null
    let lastFrameAt = performance.now()

    const step = (now: number) => {
      const deltaSeconds = Math.min((now - lastFrameAt) / 1000, MAX_FRAME_SECONDS)
      lastFrameAt = now

      const state = stateRef.current
      const hasEnded = advance(state, deltaSeconds)

      if (scoreRef.current !== null) {
        scoreRef.current.textContent = String(getDisplayScore(state))
      }
      renderFrame()

      if (hasEnded) {
        frameId = null
        const score = getDisplayScore(state)
        setFinalScore(score)
        if (score > highScoreRef.current) setHighScore(score)
        setStatus('over')
        return
      }

      frameId = requestAnimationFrame(step)
    }

    const stop = () => {
      if (frameId === null) return
      cancelAnimationFrame(frameId)
      frameId = null
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop()
        return
      }
      if (frameId !== null || stateRef.current.status !== 'running') return
      lastFrameAt = performance.now()
      frameId = requestAnimationFrame(step)
    }

    frameId = requestAnimationFrame(step)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [status, renderFrame, setHighScore])

  const handleAction = useCallback(() => {
    const state = stateRef.current

    if (state.status === 'over') {
      stateRef.current = createRunningGameState()
      setStatus('running')
      return
    }

    jump(state)
    if (state.status === 'running') setStatus('running')
  }, [])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!ACTION_KEYS.has(event.key)) return
      // Space would otherwise scroll the page out from under the game.
      event.preventDefault()
      handleAction()
    },
    [handleAction]
  )

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <div
        ref={containerRef}
        role="application"
        aria-label="Supa Santa, an endless runner. Press space to jump."
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handleAction}
        className={cn(
          'relative w-full select-none overflow-hidden rounded-md border border-default',
          'outline-none focus-visible:ring-2 focus-visible:ring-foreground-muted'
        )}
      >
        {/* aria-hidden on the wrapper: a bare <canvas> counts as focusable. */}
        <div aria-hidden>
          {/* eslint-disable-next-line jsx-a11y/control-has-associated-label -- Decorative canvas; the wrapper is aria-hidden so it is not exposed at all. */}
          <canvas
            ref={canvasRef}
            className="block w-full"
            style={{ aspectRatio: `${WORLD_WIDTH} / ${WORLD_HEIGHT}` }}
          />
        </div>

        <div className="pointer-events-none absolute right-3 top-2 flex gap-3 font-mono text-xs text-foreground-light">
          <span>
            Best <span className="tabular-nums">{highScore}</span>
          </span>
          <span>
            Score{' '}
            <span ref={scoreRef} className="tabular-nums">
              0
            </span>
          </span>
        </div>

        {status === 'ready' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <p className="rounded-md bg-background/80 px-3 py-1.5 text-sm text-foreground">
              Press space to jump
            </p>
          </div>
        )}

        {status === 'over' && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1">
            <p className="text-sm font-medium text-foreground">Game over</p>
            <p className="text-xs text-foreground-light">Press space to play again</p>
          </div>
        )}
      </div>

      <p aria-live="polite" className="sr-only">
        {status === 'over' ? `Game over. You scored ${finalScore}.` : ''}
      </p>
    </div>
  )
}
