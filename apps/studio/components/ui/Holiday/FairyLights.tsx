import { useReducedMotion } from 'common'
import { cn } from 'ui'

interface FairyLightsProps {
  className?: string
}

const BULB_COLORS = ['#E5484D', '#3ECF8E', '#F5B700', '#5B9DF9'] as const

/**
 * Enough bulbs to read as a string at laptop width, few enough to stay a row
 * of dots rather than a solid line on a narrow window.
 */
const BULB_COUNT = 28

/** Spread the twinkle across a few offsets so the string is not in lockstep. */
const TWINKLE_OFFSETS = 6
const TWINKLE_STEP_MS = 240
const TWINKLE_DURATION_MS = 2600

/**
 * A string of bulbs hanging off the bottom edge of the top navigation.
 *
 * Plain DOM rather than SVG, so the spacing follows the width of the header
 * without stretching the bulbs out of round. Under `prefers-reduced-motion`
 * the string still hangs there, it simply stops twinkling.
 */
export const FairyLights = ({ className }: FairyLightsProps) => {
  const isReducedMotion = useReducedMotion()

  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-x-0 -bottom-1 flex justify-between px-6',
        className
      )}
    >
      {Array.from({ length: BULB_COUNT }, (_, index) => {
        const color = BULB_COLORS[index % BULB_COLORS.length]

        return (
          <span
            key={index}
            className={cn('h-1.5 w-1.5 rounded-full', !isReducedMotion && 'animate-pulse')}
            style={{
              background: color,
              boxShadow: `0 0 6px ${color}`,
              animationDelay: `${(index % TWINKLE_OFFSETS) * TWINKLE_STEP_MS}ms`,
              animationDuration: `${TWINKLE_DURATION_MS}ms`,
            }}
          />
        )
      })}
    </div>
  )
}
