import dayjs from 'dayjs'
import { useId, useState } from 'react'
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'

import { MaintenanceTimeline } from './MaintenanceTimeline'
import { type UpdateScheduleValue, weekdays } from './preview'
import {
  nextAvailableStart,
  isAvailableStart,
  overlapsBackup,
  timeToMinutes,
  maintenanceMinutes,
  formatMinutes,
} from './update-window.utils'

const times = Array.from({ length: 48 }, (_, slot) => {
  const hour = String(Math.floor(slot / 2)).padStart(2, '0')
  return `${hour}:${slot % 2 === 0 ? '00' : '30'}`
})

export function UpdateWindowPicker({
  value: committedValue,
  onChange,
  after,
  savedValue,
}: {
  savedValue?: UpdateScheduleValue
  value: UpdateScheduleValue
  onChange: (value: UpdateScheduleValue) => void
  after?: string
}) {
  const [previewStart, setPreviewStart] = useState<string | null>(null)
  const value = previewStart === null ? committedValue : { ...committedValue, start: previewStart }
  const originalDay = after ? dayjs.utc(after).day() : undefined
  const firstDayMinimum = after
    ? Math.floor(timeToMinutes(dayjs.utc(after).format('HH:mm')) / 30) * 30 + 30
    : 0
  const minimumStart = value.day === originalDay ? firstDayMinimum : 0
  const dayOffset = originalDay === undefined ? undefined : (value.day - originalDay + 7) % 7
  const canUseOriginalDay = times.some((time) => isAvailableStart(time, firstDayMinimum))

  function handleDayChange(day: number) {
    const minimum = day === originalDay ? firstDayMinimum : 0
    const start = isAvailableStart(value.start, minimum)
      ? value.start
      : times.find((time) => isAvailableStart(time, minimum))
    if (start !== undefined) onChange({ day, start })
  }
  const backupId = useId()
  const hasOverlap = overlapsBackup(value.start)
  return (
    <div className="flex flex-col gap-3">
      <MaintenanceTimeline
        onPreviewChange={setPreviewStart}
        minimumStart={minimumStart}
        savedStart={savedValue && savedValue.day === value.day ? savedValue.start : undefined}
        windowLabel={after ? 'Proposed time' : 'Weekly update window'}
        comparisonLabels={
          after ? { previous: 'Original time', current: 'Proposed time' } : undefined
        }
        dayPicker={
          <ScheduleDaySelect
            value={value.day}
            after={after}
            onChange={handleDayChange}
            canUseOriginalDay={canUseOriginalDay}
          />
        }
        timePicker={
          <ScheduleTimeSelect
            value={value.start}
            minimumStart={minimumStart}
            onChange={(start) => onChange({ ...value, start })}
          />
        }
        onDayChange={(direction) => handleDayChange((value.day + direction + 7) % 7)}
        canPreviousDay={dayOffset !== 0 && (dayOffset !== 1 || canUseOriginalDay)}
        canNextDay={dayOffset !== 6}
        start={value.start}
        legendStart={committedValue.start}
        onChange={(start) => onChange({ ...value, start })}
      />
      <div id={backupId} aria-live="polite" className="text-xs empty:hidden">
        {hasOverlap && (
          <div
            role="alert"
            className="flex flex-col items-start gap-2 rounded-md border border-destructive-400 bg-destructive-200 p-3"
          >
            <p>This window overlaps the daily backup.</p>
            <Button
              size="tiny"
              onClick={() => onChange({ ...value, start: nextAvailableStart(value.start) })}
            >
              Use {nextAvailableStart(value.start)} UTC
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function ScheduleDaySelect({
  value,
  after,
  onChange,
  canUseOriginalDay,
}: {
  value: number
  after?: string
  onChange: (day: number) => void
  canUseOriginalDay: boolean
}) {
  const options = weekdays.map((_, index) => {
    const date = after ? dayjs.utc(after).add(index, 'day') : undefined
    const day = date?.day() ?? index
    return {
      day,
      label: date?.format('dddd, MMM D') ?? weekdays[day],
      disabled: !!after && index === 0 && !canUseOriginalDay,
    }
  })
  return (
    <Select value={String(value)} onValueChange={(day) => onChange(Number(day))}>
      <div className="inline-grid min-w-0 flex-1 items-center sm:flex-none">
        {options.map(({ day, label }) => (
          <span
            key={day}
            aria-hidden
            className="invisible col-start-1 row-start-1 whitespace-nowrap px-1 text-xs"
          >
            {label}
          </span>
        ))}
        <SelectTrigger
          showChevron={false}
          aria-label="Day of week"
          size="tiny"
          className="col-start-1 row-start-1 w-full justify-center border-transparent px-1 shadow-none text-xs text-center"
        >
          <SelectValue />
        </SelectTrigger>
      </div>
      <SelectContent>
        {options.map(({ day, label, disabled }) => (
          <SelectItem key={day} value={String(day)} disabled={disabled}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function ScheduleTimeSelect({
  value,
  onChange,
  minimumStart,
}: {
  value: string
  onChange: (time: string) => void
  minimumStart: number
}) {
  const end = timeToMinutes(value) + maintenanceMinutes
  return (
    <Select value={value} onValueChange={onChange}>
      <div className="inline-grid min-w-0 flex-1 items-center sm:flex-none">
        <span
          aria-hidden
          className="invisible col-start-1 row-start-1 whitespace-nowrap px-1 text-xs tabular-nums"
        >
          23:30 to 02:30 UTC (+1 day)
        </span>
        <SelectTrigger
          showChevron={false}
          aria-label="Start time in UTC"
          size="tiny"
          className="col-start-1 row-start-1 w-full justify-center border-transparent px-1 shadow-none text-xs text-center tabular-nums"
        >
          <SelectValue>
            <span>
              {value} to {formatMinutes(end)} UTC{end >= 1440 && <span> (+1 day)</span>}
            </span>
          </SelectValue>
        </SelectTrigger>
      </div>
      <SelectContent>
        {times.map((time) => (
          <SelectItem key={time} value={time} disabled={!isAvailableStart(time, minimumStart)}>
            <span className="tabular-nums">{time} UTC</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
