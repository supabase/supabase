import { useReducedMotion } from 'motion/react'
import { useEffect, useId, useState } from 'react'
import { cn } from 'ui'
import {
  BEAM_ALPHA,
  FLUID_RISE_MS,
  hash,
  isBeamAt,
  rampGlyph,
} from 'ui-patterns/IsoShape/IsoShape.glyphs'

import type { NewProjectType } from './ProjectTypePicker'

type Point = [number, number]

interface Face {
  points: Point[]
  /** Added to every glyph's density, so faces shade like the sides of a lit object */
  shade: number
}

// The type icons' shapes on lucide's 24 unit grid: the Zap bolt, and the Box as three faces
const SHAPES: Record<NewProjectType, Face[]> = {
  spark: [
    {
      points: [
        [13, 2],
        [3, 14],
        [12, 14],
        [11, 22],
        [21, 10],
        [12, 10],
      ],
      shade: 0.15,
    },
  ],
  standard: [
    {
      points: [
        [12, 2],
        [21, 7],
        [12, 12],
        [3, 7],
      ],
      shade: 0,
    },
    {
      points: [
        [3, 7],
        [12, 12],
        [12, 22],
        [3, 17],
      ],
      shade: 0.2,
    },
    {
      points: [
        [12, 12],
        [21, 7],
        [21, 17],
        [12, 22],
      ],
      shade: 0.4,
    },
  ],
}

// kb's glyph grid, in the 24 unit space: cells a little taller than wide, like monospace type
const CELL_WIDTH = 1.15
const CELL_HEIGHT = 1.45
const GLYPH_SIZE = 1.7
const TOP = 2
const BOTTOM = 22
const RESTING_LEVEL = 0.45
const LEVEL_STEP = 0.12

interface Glyph {
  key: string
  x: number
  y: number
  glyph: string
  isBeam: boolean
}

const isInside = ([x, y]: Point, polygon: Point[]) => {
  let isIn = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) isIn = !isIn
  }
  return isIn
}

/** Glyphs filling the shape from the bottom up to `level`, thinning toward the surface */
const getGlyphs = ({
  faces,
  level,
  step,
  showBeams,
}: {
  faces: Face[]
  level: number
  step: number
  showBeams: boolean
}): Glyph[] => {
  const surface = BOTTOM - (BOTTOM - TOP) * level
  const glyphs: Glyph[] = []
  for (let row = 0; TOP + row * CELL_HEIGHT < BOTTOM; row++) {
    const y = TOP + (row + 0.5) * CELL_HEIGHT
    if (y < surface) continue
    // deeper rows are denser, as in the kb fluid
    const depth = Math.min(1, (y - surface) / Math.max(1, BOTTOM - surface) + 0.25)
    for (let col = 0; col * CELL_WIDTH < 24; col++) {
      const x = (col + 0.5) * CELL_WIDTH
      const face = faces.find((f) => isInside([x, y], f.points))
      if (face === undefined) continue
      const cell = row + step
      const glyph = rampGlyph(Math.min(0.99, hash(col, cell) * (0.3 + 0.55 * depth) + face.shade))
      if (glyph === ' ') continue
      glyphs.push({
        key: `${row}:${col}`,
        x,
        y,
        glyph,
        isBeam: showBeams && isBeamAt({ col, row: cell, now: step * FLUID_RISE_MS }),
      })
    }
  }
  return glyphs
}

/** Rises to full while active and settles back to the resting level, a row of glyphs at a time */
const useFluid = (isActive: boolean) => {
  const shouldReduceMotion = useReducedMotion()
  const target = isActive ? 1 : RESTING_LEVEL
  const [level, setLevel] = useState(target)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (shouldReduceMotion) {
      setLevel(target)
      return
    }
    const interval = setInterval(() => {
      setLevel((current) =>
        current < target
          ? Math.min(target, current + LEVEL_STEP)
          : Math.max(target, current - LEVEL_STEP)
      )
      if (isActive) setStep((current) => current + 1)
    }, FLUID_RISE_MS)
    return () => clearInterval(interval)
  }, [isActive, shouldReduceMotion, target])

  return { level, step }
}

interface ProjectTypeIllustrationProps {
  type: NewProjectType
  isActive: boolean
  className?: string
}

/**
 * The project type's icon drawn in the kb's glyph style: a thin outline, filled with a rising
 * glyph fluid that brightens with brand-colored glyphs while the card is hovered or picked.
 */
export function ProjectTypeIllustration({
  type,
  isActive,
  className,
}: ProjectTypeIllustrationProps) {
  const faces = SHAPES[type]
  const { level, step } = useFluid(isActive)
  const glyphs = getGlyphs({ faces, level, step, showBeams: isActive })
  const clipId = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('overflow-visible', className)}>
      <defs>
        <clipPath id={clipId}>
          {faces.map((face) => (
            <polygon key={face.points.join()} points={face.points.join(' ')} />
          ))}
        </clipPath>
      </defs>
      {faces.map((face) => (
        <polygon
          key={face.points.join()}
          points={face.points.join(' ')}
          className="fill-background-surface-75"
        />
      ))}
      <g
        clipPath={`url(#${clipId})`}
        className={cn(
          'font-mono transition-colors duration-300',
          isActive ? 'fill-foreground-lighter' : 'fill-foreground-muted'
        )}
        fontSize={GLYPH_SIZE}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {glyphs.map((glyph) => (
          <text
            key={glyph.key}
            x={glyph.x}
            y={glyph.y}
            className={cn(glyph.isBeam && 'fill-brand')}
            fillOpacity={glyph.isBeam ? BEAM_ALPHA : undefined}
          >
            {glyph.glyph}
          </text>
        ))}
      </g>
      <g
        fill="none"
        strokeWidth={1.25}
        strokeLinejoin="round"
        strokeLinecap="round"
        className={cn(
          'transition-colors duration-300',
          isActive ? 'stroke-foreground-light' : 'stroke-border-stronger'
        )}
      >
        {faces.map((face) => (
          <polygon
            key={face.points.join()}
            points={face.points.join(' ')}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  )
}
