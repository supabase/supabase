import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import {
  backupEnd,
  backupStart,
  formatMinutes,
  maintenanceMinutes,
  isAvailableStart,
  timeToMinutes,
} from './update-window.utils'

export const backupPattern =
  'repeating-linear-gradient(135deg, currentColor 0 2px, transparent 2px 5px)'

export function MaintenanceTrack({
  start,
  savedStart,
  onChange,
  onPreviewChange,
  hasDailyBackup = true,
  minimumStart = 0,
}: {
  minimumStart?: number
  hasDailyBackup?: boolean
  savedStart?: string
  start: string
  onChange?: (start: string) => void
  onPreviewChange?: (start: string | null) => void
}) {
  const drag = useRef<{ x: number; minute: number; latest: string } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const geometry = 'inset-y-1 rounded-lg'
  const minute = timeToMinutes(start)

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!onChange || event.button !== 0) return
    if (!(event.target instanceof Element) || !event.target.closest('[data-maintenance-window]'))
      return
    setIsDragging(true)
    drag.current = { x: event.clientX, minute, latest: start }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus()
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!onChange || !drag.current) return
    const delta =
      ((event.clientX - drag.current.x) / event.currentTarget.getBoundingClientRect().width) * 1440
    const next = (((Math.round((drag.current.minute + delta) / 30) * 30) % 1440) + 1440) % 1440
    if (isAvailableStart(formatMinutes(next), minimumStart)) {
      drag.current.latest = formatMinutes(next)
      if (onPreviewChange) onPreviewChange(drag.current.latest)
      else onChange(drag.current.latest)
    }
  }

  function handlePointerUp() {
    const latest = drag.current?.latest
    drag.current = null
    setIsDragging(false)
    if (latest !== undefined && onPreviewChange) onChange?.(latest)
    onPreviewChange?.(null)
  }

  function handlePointerCancel() {
    drag.current = null
    setIsDragging(false)
    onPreviewChange?.(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!onChange) return
    let direction = 0
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') direction = 1
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') direction = -1
    if (!direction) return
    event.preventDefault()
    const next = formatMinutes((minute + direction * 60 + 1440) % 1440)
    if (isAvailableStart(next, minimumStart)) onChange(next)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <div
          role={onChange ? 'slider' : 'img'}
          tabIndex={onChange ? 0 : undefined}
          aria-label={
            onChange
              ? 'Maintenance start time'
              : `Weekly update window, ${start} to ${formatMinutes(minute + maintenanceMinutes)} UTC`
          }
          aria-valuemin={onChange ? minimumStart : undefined}
          aria-valuemax={onChange ? 1410 : undefined}
          aria-valuenow={onChange ? minute : undefined}
          aria-valuetext={onChange ? `${start} UTC, three-hour window` : undefined}
          className={cn(
            'group/track relative h-10 touch-none select-none overflow-hidden rounded-sm bg-surface-200 focus-ring',
            isDragging ? 'cursor-grabbing' : 'cursor-default'
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={handlePointerUp}
          onKeyDown={handleKeyDown}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 inset-y-2 grid grid-cols-[repeat(12,minmax(0,1fr))] opacity-50"
          >
            {Array.from({ length: 12 }, (_, hour) => (
              <span key={hour} className="border-l-2 border-default first:border-l-0" />
            ))}
          </div>
          {savedStart &&
            savedStart !== start &&
            [0, -1440].map((offset) => (
              <div
                key={offset}
                aria-hidden
                data-saved-window
                className={cn(
                  'pointer-events-none absolute border border-primary/30 bg-primary/10',
                  geometry
                )}
                style={{
                  width: `${maintenanceMinutes / 14.4}%`,
                  transform: `translateX(${((timeToMinutes(savedStart) + offset) / maintenanceMinutes) * 100}%)`,
                }}
              />
            ))}
          {[0, -1440].map((offset) => (
            <div
              key={offset}
              data-maintenance-window
              className={cn(
                'group/window absolute flex items-center justify-center text-primary-solid-foreground',
                geometry,
                'border border-primary bg-primary-solid shadow-sm',
                onChange && (isDragging ? 'cursor-grabbing' : 'cursor-grab'),
                !isDragging &&
                  'motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out'
              )}
              style={{
                width: `${maintenanceMinutes / 14.4}%`,
                transform: `translateX(${((minute + offset) / maintenanceMinutes) * 100}%)`,
              }}
            >
              {onChange && (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      'pointer-events-none absolute inset-1 rounded-md bg-background opacity-0 shadow-sm transition-opacity duration-150 group-hover/window:opacity-100 group-focus-visible/track:opacity-100',
                      isDragging && 'opacity-100'
                    )}
                  />
                  <svg
                    aria-hidden
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className={cn(
                      'pointer-events-none relative size-5 text-primary-solid-foreground opacity-30 transition-colors duration-150 group-hover/window:text-foreground-muted group-hover/window:opacity-50 group-focus-visible/track:text-foreground-muted group-focus-visible/track:opacity-50',
                      isDragging && 'text-foreground-muted opacity-50'
                    )}
                  >
                    {[8, 16, 24].map((y) => (
                      <g key={y}>
                        {[5, 12.5, 20, 27.5].map((x) => (
                          <circle key={x} cx={x} cy={y} r="0.9" />
                        ))}
                      </g>
                    ))}
                  </svg>
                </>
              )}
            </div>
          ))}
        </div>
        {hasDailyBackup && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                tabIndex={0}
                type="button"
                aria-label="Daily backup, 02:00 to 02:30 UTC. Unavailable for maintenance."
                className={cn(
                  'absolute cursor-not-allowed border border-purple-700 bg-purple-300 text-purple-700 focus-ring',
                  geometry
                )}
                style={{
                  backgroundImage: backupPattern,
                  left: `${backupStart / 14.4}%`,
                  width: `${(backupEnd - backupStart) / 14.4}%`,
                }}
              />
            </TooltipTrigger>
            <TooltipContent side="top">Daily backup</TooltipContent>
          </Tooltip>
        )}
      </div>
      <div
        aria-hidden
        className="flex justify-between text-xs text-foreground-lighter tabular-nums"
      >
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>24:00</span>
      </div>
    </div>
  )
}
