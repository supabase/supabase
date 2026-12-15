import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, cn } from 'ui'

import { MaintenanceTrack, backupPattern } from './MaintenanceTrack'
import { maintenanceWindowClassName } from './update-window.styles'
import { formatMinutes, isAvailableStart, timeToMinutes } from './update-window.utils'

export function MaintenanceTimeline({
  start,
  legendStart = start,
  savedStart,
  onChange,
  onPreviewChange,
  dayPicker,
  timePicker,
  windowLabel,
  comparisonLabels = { previous: 'Previous window', current: 'Proposed window' },
  onDayChange,
  hasDailyBackup = true,
  minimumStart = 0,
  canPreviousDay = true,
  canNextDay = true,
}: {
  minimumStart?: number
  hasDailyBackup?: boolean
  windowLabel: string
  comparisonLabels?: { previous: string; current: string }
  dayPicker: ReactNode
  timePicker: ReactNode
  onDayChange?: (direction: number) => void
  canPreviousDay?: boolean
  canNextDay?: boolean
  savedStart?: string
  start: string
  legendStart?: string
  onChange?: (start: string) => void
  onPreviewChange?: (start: string | null) => void
}) {
  const hasPreviousWindow = savedStart !== undefined && savedStart !== legendStart
  const minute = timeToMinutes(start)
  const previous = formatMinutes((minute - 60 + 1440) % 1440)
  const next = formatMinutes((minute + 60) % 1440)

  return (
    <div className="flex flex-col gap-3">
      <div
        className={
          onChange
            ? 'flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between'
            : 'flex flex-col items-start gap-0.5'
        }
      >
        <div
          className={
            onChange
              ? 'flex w-full items-center justify-between gap-1 sm:w-auto'
              : 'text-sm font-medium text-foreground'
          }
        >
          {onDayChange && (
            <Button
              variant="text"
              size="tiny"
              aria-label="Previous day"
              disabled={!canPreviousDay}
              onClick={() => onDayChange(-1)}
              icon={<ChevronLeftIcon aria-hidden className="size-3" />}
            />
          )}
          {dayPicker}
          {onDayChange && (
            <Button
              variant="text"
              size="tiny"
              aria-label="Next day"
              disabled={!canNextDay}
              onClick={() => onDayChange(1)}
              icon={<ChevronRightIcon aria-hidden className="size-3" />}
            />
          )}
        </div>
        <div
          className={
            onChange
              ? 'flex w-full items-center justify-between gap-1 sm:w-auto'
              : 'text-sm text-foreground-light tabular-nums'
          }
        >
          {onChange && (
            <Button
              variant="text"
              size="tiny"
              aria-label="Move maintenance one hour earlier"
              disabled={!isAvailableStart(previous, minimumStart)}
              onClick={() => onChange(previous)}
              icon={<ChevronLeftIcon aria-hidden className="size-3" />}
            />
          )}
          {timePicker}
          {onChange && (
            <Button
              variant="text"
              size="tiny"
              aria-label="Move maintenance one hour later"
              disabled={!isAvailableStart(next, minimumStart)}
              onClick={() => onChange(next)}
              icon={<ChevronRightIcon aria-hidden className="size-3" />}
            />
          )}
        </div>
      </div>
      <MaintenanceTrack
        start={start}
        savedStart={savedStart}
        onChange={onChange}
        onPreviewChange={onPreviewChange}
        hasDailyBackup={hasDailyBackup}
        minimumStart={minimumStart}
      />
      {hasDailyBackup && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground-light">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-3.5 shrink-0 rounded-sm border border-purple-700/50 bg-purple-300/30 text-purple-700/50"
              style={{ backgroundImage: backupPattern }}
            />
            <span>Daily backup</span>
          </span>
          {hasPreviousWindow && (
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-3.5 shrink-0 rounded-sm border border-dashed border-primary/50"
              />
              <span>{comparisonLabels.previous}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn('size-3.5 shrink-0 rounded-sm', maintenanceWindowClassName)}
            />
            <span>{hasPreviousWindow ? comparisonLabels.current : windowLabel}</span>
          </span>
        </div>
      )}
    </div>
  )
}
