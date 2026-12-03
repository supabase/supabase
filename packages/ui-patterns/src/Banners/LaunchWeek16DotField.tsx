'use client'

import { useId } from 'react'
import { cn } from 'ui'

import styles from './LaunchWeek16DotField.module.css'

const WAVE_DOTS = Array.from({ length: 96 * 12 }, (_, index) => {
  const column = index % 96
  const row = Math.floor(index / 96)
  const seed = Math.sin(column * 127.1 + row * 311.7) * 43758.5453
  const variation = seed - Math.floor(seed)
  const phaseSeed = Math.sin(column * 269.5 + row * 183.3) * 43758.5453
  const phase = phaseSeed - Math.floor(phaseSeed)
  const field =
    (Math.sin(column * 0.18 + Math.sin(row * 0.22) * 0.8) +
      Math.cos(column * 0.39 - row * 0.12) * 0.45 +
      1.45) /
    2.9

  return {
    cx: column * 9 + 4.5,
    cy: row * 9 + 4.5,
    r: 0.35 + field ** 1.5 * 2,
    opacity: variation < field * 0.85 + 0.15 ? 0.45 + field * 0.55 : 0,
    duration: 1 + phase,
    delay: -variation * 2,
  }
})

export const LaunchWeek16DotField = ({ className }: { className?: string }) => {
  const patternId = useId()

  return (
    <svg
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 h-full w-full text-brand opacity-40',
        className
      )}
    >
      <defs>
        <pattern id={patternId} width="864" height="108" patternUnits="userSpaceOnUse">
          {WAVE_DOTS.map(({ duration, delay, ...dot }, index) => (
            <circle
              key={index}
              {...dot}
              fill="currentColor"
              className={styles.dot}
              style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
            />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  )
}
