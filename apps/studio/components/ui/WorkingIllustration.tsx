import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react'
import { useEffect, useId, useState } from 'react'
import { cn } from 'ui'
import { IsoShape } from 'ui-patterns/IsoShape/IsoShape'
import type { IsoShapeName } from 'ui-patterns/IsoShape/IsoShape.shapes'

const FILL_SECONDS = 1.6
const FLOAT_SECONDS = 3

/**
 * An IsoShape drawn like the create-project illustrations, for a state that's waiting on work.
 * Idle, it floats. While work goes on, its moving parts rise and settle on a loop.
 */
export const WorkingIllustration = ({
  shape,
  isWorking = false,
  className,
}: {
  shape: IsoShapeName
  isWorking?: boolean
  className?: string
}) => {
  const shouldReduceMotion = useReducedMotion()
  const grainId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const activation = useMotionValue(0)
  const [renderedActivation, setRenderedActivation] = useState(0)
  useMotionValueEvent(activation, 'change', setRenderedActivation)

  const isAnimated = isWorking && !shouldReduceMotion

  // Raise and settle the shape's moving parts for as long as work goes on
  useEffect(() => {
    if (!isAnimated) {
      const controls = animate(activation, 0, { duration: 0.4, ease: 'easeOut' })
      return () => controls.stop()
    }
    const controls = animate(activation, [0, 1, 1, 0], {
      duration: FILL_SECONDS * 2,
      times: [0, 0.45, 0.6, 1],
      ease: 'easeInOut',
      repeat: Infinity,
    })
    return () => controls.stop()
  }, [activation, isAnimated])

  return (
    <motion.span
      aria-hidden
      style={{ filter: `url(#${grainId})` }}
      className={cn('flex', className)}
      animate={shouldReduceMotion || isWorking ? { y: 0 } : { y: [0, -6, 0] }}
      transition={{ duration: FLOAT_SECONDS, ease: 'easeInOut', repeat: Infinity }}
    >
      <svg className="absolute size-0">
        {/* srgb keeps the fill's color. the default linear rgb shifts it toward green */}
        <filter id={grainId} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={1.1} numOctaves={1} seed={7} />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -0.55"
            result="grain"
          />
          <feComposite in="SourceGraphic" in2="grain" operator="in" />
        </filter>
      </svg>
      <IsoShape
        name={shape}
        activation={renderedActivation}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full fill-background-200 text-foreground-muted"
      />
    </motion.span>
  )
}
