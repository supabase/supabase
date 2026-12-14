import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from 'ui'

import { MaintenanceTrack, backupPattern } from './MaintenanceTrack'
import { formatMinutes, overlapsBackup, timeToMinutes } from './update-window.utils'

export function MaintenanceTimeline({
  start,
  onChange,
  dayPicker,
  timePicker,
  windowLabel,
  onDayChange,
  hasDailyBackup = true,
  canPreviousDay = true,
  canNextDay = true,
}: {
  hasDailyBackup?: boolean
  windowLabel: string
  dayPicker: ReactNode
  timePicker: ReactNode
  onDayChange?: (direction: number) => void
  canPreviousDay?: boolean
  canNextDay?: boolean
  start: string
  onChange?: (start: string) => void
}) {
  const minute = timeToMinutes(start)
  const previous = formatMinutes((minute - 60 + 1440) % 1440)
  const next = formatMinutes((minute + 60) % 1440)

  return (
    <div className="flex flex-col gap-3">
      <div
        className={
          onChange
            ? 'flex flex-wrap items-center justify-between gap-2 text-xs'
            : 'flex flex-col items-start gap-1'
        }
      >
        <div className={onChange ? 'flex items-center gap-1' : 'text-xl font-medium'}>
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
        <div className={onChange ? 'flex items-center gap-1' : 'text-lg tabular-nums'}>
          {onChange && (
            <Button
              variant="text"
              size="tiny"
              aria-label="Move maintenance one hour earlier"
              disabled={overlapsBackup(previous)}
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
              disabled={overlapsBackup(next)}
              onClick={() => onChange(next)}
              icon={<ChevronRightIcon aria-hidden className="size-3" />}
            />
          )}
        </div>
      </div>
      <MaintenanceTrack start={start} onChange={onChange} hasDailyBackup={hasDailyBackup} />
      {hasDailyBackup && (
        <div className="flex items-center gap-1.5 text-xs text-foreground-light">
          <span
            aria-hidden
            className="size-3.5 rounded-sm border border-purple-700 bg-purple-300 text-purple-700"
            style={{ backgroundImage: backupPattern }}
          />
          <span>Daily backup</span>
          <span
            aria-hidden
            className="ml-3 size-3.5 rounded-sm border border-brand-500 bg-brand-300"
          />
          <span>{windowLabel}</span>
        </div>
      )}
    </div>
  )
}
