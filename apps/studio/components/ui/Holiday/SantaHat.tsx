/* eslint-disable shadcn/no-raw-colors -- A Santa hat is red and white in both
   themes. These are costume colors, not theme colors, and mapping them onto
   semantic tokens would make the hat change color with the brand. */
import type { CSSProperties } from 'react'
import { cn } from 'ui'

interface SantaHatProps {
  className?: string
  style?: CSSProperties
}

/**
 * A small hat to perch on the corner of an avatar.
 *
 * Decorative only, so it carries `aria-hidden` itself rather than relying on
 * callers to remember. The white brim and pom carry a faint outline because
 * they would otherwise disappear against a light background.
 */
export const SantaHat = ({ className, style }: SantaHatProps) => (
  <svg
    viewBox="0 0 24 24"
    style={style}
    fill="none"
    aria-hidden
    focusable="false"
    className={cn('pointer-events-none', className)}
  >
    {/* Cone, flopping to the right */}
    <path
      d="M2.8 15.4C3.2 9 7 3.6 13 2.6c3.3-.55 6 0 7.4 1.2-2.9 1.8-5.2 5.7-4.7 11.6H2.8Z"
      fill="#E5484D"
    />
    {/* Shaded fold, so the hat is not a flat blob at small sizes */}
    <path d="M8.4 4.4C5.6 6.9 3.8 10.6 3.6 15.4H2.8C3.1 10.2 5.1 6 8.4 4.4Z" fill="#C13438" />
    <circle
      cx="20.5"
      cy="4.3"
      r="2.7"
      fill="#FFFFFF"
      stroke="rgb(0 0 0 / 0.14)"
      strokeWidth="0.6"
    />
    <rect
      x="1.2"
      y="14.3"
      width="16.4"
      height="5"
      rx="2.5"
      fill="#FFFFFF"
      stroke="rgb(0 0 0 / 0.14)"
      strokeWidth="0.6"
    />
  </svg>
)
