import dayjs from 'dayjs'
import { useId } from 'react'
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'

import { MaintenanceTimeline } from './MaintenanceTimeline'
import { type UpdateScheduleValue, weekdays } from './preview'
import {
  nextAvailableStart,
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
  value,
  onChange,
  after,
}: {
  value: UpdateScheduleValue
  onChange: (value: UpdateScheduleValue) => void
  after?: string
}) {
  const dayOffset = after ? ((value.day - dayjs.utc(after).day() + 6) % 7) + 1 : undefined
  const backupId = useId()
  const hasOverlap = overlapsBackup(value.start)
  return (
    <div className="flex flex-col gap-3">
      <MaintenanceTimeline
        windowLabel={after ? 'Deferred update window' : 'Weekly update window'}
        dayPicker={
          <ScheduleDaySelect
            value={value.day}
            after={after}
            onChange={(day) => onChange({ ...value, day })}
          />
        }
        timePicker={
          <ScheduleTimeSelect
            value={value.start}
            onChange={(start) => onChange({ ...value, start })}
          />
        }
        onDayChange={(direction) => onChange({ ...value, day: (value.day + direction + 7) % 7 })}
        canPreviousDay={dayOffset !== 1}
        canNextDay={dayOffset !== 7}
        start={value.start}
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
}: {
  value: number
  after?: string
  onChange: (day: number) => void
}) {
  return (
    <Select value={String(value)} onValueChange={(day) => onChange(Number(day))}>
      <SelectTrigger
        showChevron={false}
        aria-label="Day of week"
        size="tiny"
        className={
          after
            ? 'w-40 justify-center border-transparent shadow-none text-xs text-center'
            : 'w-28 justify-center border-transparent shadow-none text-xs text-center'
        }
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {weekdays.map((_, index) => {
          const date = after ? dayjs.utc(after).add(index + 1, 'day') : undefined
          const day = date?.day() ?? index
          return (
            <SelectItem key={day} value={String(day)}>
              {date?.format('dddd, MMM D') ?? weekdays[day]}
            </SelectItem>
          )
        })}
      </SelectContent>
    </Select>
  )
}

function ScheduleTimeSelect({
  value,
  onChange,
}: {
  value: string
  onChange: (time: string) => void
}) {
  const end = timeToMinutes(value) + maintenanceMinutes
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        showChevron={false}
        aria-label="Start time in UTC"
        size="tiny"
        className="w-44 justify-center border-transparent shadow-none text-xs text-center tabular-nums"
      >
        <SelectValue>
          <span>
            {value} to {formatMinutes(end)} UTC{end >= 1440 && <span> (+1 day)</span>}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {times.map((time) => (
          <SelectItem key={time} value={time} disabled={overlapsBackup(time)}>
            <span className="tabular-nums">{time} UTC</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
