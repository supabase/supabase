import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { Button, Calendar, cn, Popover, PopoverContent, PopoverTrigger } from 'ui'

import {
  DEFAULT_RANGE_DAYS,
  formatRange,
  getCustomRange,
  getMatchingPreset,
  getPresetRange,
  TIME_RANGE_PRESETS,
  type TimeRangePreset,
} from './UsageMeter.utils'

interface TimeRange {
  from: string
  to: string
}

interface RangePreset {
  label: string
  range: TimeRange
}

interface TimeRangePickerProps {
  /** The range on screen. `null` while the default range is loading. */
  range: TimeRange | null
  /** Freshness watermark. Ranges end here at the latest. */
  dataThrough: string
  onChange: (range: TimeRange) => void
  /** Ranges listed before the standard presets, e.g. billing cycles. */
  extraPresets?: RangePreset[]
}

/** A UTC date as a local calendar day, as the calendar works in local days. */
const toCalendarDay = (time: string) => {
  const date = new Date(time)
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

const isSameRange = (a: TimeRange, b: TimeRange) => a.from === b.from && a.to === b.to

/** Presets end at the freshness watermark. Extra presets are fixed ranges, such as billing cycles. */
export const TimeRangePicker = ({
  range,
  dataThrough,
  onChange,
  extraPresets = [],
}: TimeRangePickerProps) => {
  const [open, setOpen] = useState(false)
  const [selection, setSelection] = useState<DateRange | undefined>()

  const activePreset = range ? getMatchingPreset(range, dataThrough) : undefined
  const activeExtra = range && extraPresets.find((preset) => isSameRange(preset.range, range))
  const triggerLabel = activeExtra
    ? activeExtra.label
    : range
      ? formatRange(range)
      : `Last ${DEFAULT_RANGE_DAYS} days`

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (isOpen && range) {
      // Last full day of the range: `to` is exclusive
      const lastDay = new Date(Date.parse(range.to) - 1).toISOString()
      setSelection({ from: toCalendarDay(range.from), to: toCalendarDay(lastDay) })
    }
  }

  const handlePreset = (preset: TimeRangePreset) => {
    onChange(getPresetRange(preset, dataThrough))
    setOpen(false)
  }

  const handleApply = () => {
    if (!selection?.from) return
    onChange(getCustomRange(selection.from, selection.to ?? selection.from, dataThrough))
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button variant="default" icon={<CalendarIcon />}>
          {triggerLabel}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-auto flex-col p-0 sm:flex-row">
        <ul
          aria-label="Presets"
          className="flex flex-col gap-1 border-b p-2 sm:border-b-0 sm:border-r"
        >
          {extraPresets.map((preset) => (
            <li key={preset.label}>
              <Button
                variant="text"
                className={cn('w-full justify-start', activeExtra === preset && 'bg-surface-300')}
                aria-pressed={activeExtra === preset}
                onClick={() => {
                  onChange(preset.range)
                  setOpen(false)
                }}
              >
                {preset.label}
              </Button>
            </li>
          ))}
          {TIME_RANGE_PRESETS.map((preset) => (
            <li key={preset.value}>
              <Button
                variant="text"
                className={cn(
                  'w-full justify-start',
                  activePreset === preset.value && 'bg-surface-300'
                )}
                aria-pressed={activePreset === preset.value}
                onClick={() => handlePreset(preset.value)}
              >
                {preset.label}
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex flex-col">
          <Calendar
            mode="range"
            numberOfMonths={1}
            selected={selection}
            onSelect={setSelection}
            defaultMonth={selection?.to}
            disabled={{ after: toCalendarDay(dataThrough) }}
          />
          <div className="flex items-center justify-between gap-2 border-t px-3 py-2">
            <p className="text-xs text-foreground-lighter">Whole days in UTC</p>
            <Button size="tiny" disabled={!selection?.from} onClick={handleApply}>
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
