import { useReducedMotion } from 'common'
import { useTheme } from 'next-themes'
import { useEffect, useRef } from 'react'
import { cn } from 'ui'

import { AURORA_FRAGMENT_SHADER, AURORA_VERTEX_SHADER } from './AuroraLights.shaders'

/** The shader is fill-rate bound, so pixels cost more here than for the snow canvas. */
const MAX_DEVICE_PIXEL_RATIO = 1.5

/** Ambient motion does not need 60fps, and halving the frames halves the GPU cost. */
const TARGET_FPS = 30
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS

/**
 * Ambient, behind a working dashboard: strong enough to notice, weak enough
 * that the page header stays comfortably readable over it.
 */
const DARK_OPACITY = 0.68
const LIGHT_OPACITY = 0.5

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type)
  if (shader === null) return null

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }

  return shader
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, AURORA_VERTEX_SHADER)
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, AURORA_FRAGMENT_SHADER)
  if (vertex === null || fragment === null) return null

  const program = gl.createProgram()
  if (program === null) return null

  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)

  // The shaders are owned by the program once linked.
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }

  return program
}

interface AuroraLightsProps {
  className?: string
}

/**
 * A band of northern lights, hanging from the top of the page.
 *
 * Drawn by a fragment shader over a single full-screen triangle pair: the
 * curtains are layered value noise rather than geometry, so there is nothing
 * to load and the cost is per-pixel rather than per-particle.
 *
 * Degrades rather than breaks: no WebGL, a shader that will not compile, or a
 * lost context all end with the component rendering nothing. Under
 * `prefers-reduced-motion` it draws a single still frame instead of animating.
 */
export const AuroraLights = ({ className }: AuroraLightsProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isReducedMotion = useReducedMotion()
  const { resolvedTheme } = useTheme()
  const isDarkMode = resolvedTheme?.includes('dark') ?? false

  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null) return

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      // The band is repainted every frame, so there is nothing worth keeping.
      preserveDrawingBuffer: false,
    })
    if (gl === null) return

    const program = createProgram(gl)
    if (program === null) return

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

    const positionLocation = gl.getAttribLocation(program, 'aPosition')
    const resolutionLocation = gl.getUniformLocation(program, 'uResolution')
    const timeLocation = gl.getUniformLocation(program, 'uTime')
    const opacityLocation = gl.getUniformLocation(program, 'uOpacity')
    const isDarkLocation = gl.getUniformLocation(program, 'uIsDark')

    gl.useProgram(program)
    gl.enableVertexAttribArray(positionLocation)
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform1f(opacityLocation, isDarkMode ? DARK_OPACITY : LIGHT_OPACITY)
    gl.uniform1f(isDarkLocation, isDarkMode ? 1 : 0)

    const devicePixelRatio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO)
    const startedAt = performance.now()

    let frameId: number | null = null
    let lastDrawnAt = 0
    let isContextLost = false

    const render = (elapsedSeconds: number) => {
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height)
      gl.uniform1f(timeLocation, elapsedSeconds)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const resize = () => {
      const width = Math.floor(canvas.clientWidth * devicePixelRatio)
      const height = Math.floor(canvas.clientHeight * devicePixelRatio)
      if (width === 0 || height === 0) return
      if (canvas.width === width && canvas.height === height) return

      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
    }

    const step = (now: number) => {
      frameId = requestAnimationFrame(step)
      if (now - lastDrawnAt < FRAME_INTERVAL_MS) return
      lastDrawnAt = now

      resize()
      render((now - startedAt) / 1000)
    }

    const start = () => {
      if (frameId !== null || isContextLost || isReducedMotion) return
      frameId = requestAnimationFrame(step)
    }

    const stop = () => {
      if (frameId === null) return
      cancelAnimationFrame(frameId)
      frameId = null
    }

    const handleVisibilityChange = () => {
      if (document.hidden) stop()
      else start()
    }

    const handleContextLost = (event: Event) => {
      // Without preventDefault the context is never restorable.
      event.preventDefault()
      isContextLost = true
      stop()
    }

    const observer = new ResizeObserver(() => {
      resize()
      // Keep a still frame correct across resizes too.
      if (isReducedMotion && !isContextLost) render(0)
    })
    observer.observe(canvas)

    canvas.addEventListener('webglcontextlost', handleContextLost)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    resize()
    if (isReducedMotion) render(0)
    else start()

    return () => {
      stop()
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      document.removeEventListener('visibilitychange', handleVisibilityChange)

      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      // Hand the GPU memory back rather than waiting for the canvas to be collected.
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [isReducedMotion, isDarkMode])

  return (
    // aria-hidden sits on the wrapper: a bare <canvas> counts as focusable, and
    // hiding a focusable element from assistive tech is an a11y error.
    <div aria-hidden className={cn('pointer-events-none', className)}>
      {/* eslint-disable-next-line jsx-a11y/control-has-associated-label -- Decorative canvas; the wrapper is aria-hidden so it is not exposed at all. */}
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}
