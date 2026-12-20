import dayjs from 'dayjs'
import { ClockIcon, HistoryIcon, LockIcon } from 'lucide-react'
import type { PropsWithChildren } from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { TZDate } from 'react-day-picker'
import {
  Button,
  ButtonProps,
  Calendar,
  cn,
  copyToClipboard,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RadioGroup,
  RadioGroupItem,
} from 'ui'

import { LOGS_LARGE_DATE_RANGE_DAYS_THRESHOLD } from './Logs.constants'
import { formatDateRange, generateHelpersFromInput } from './Logs.datePickerHelpers'
import type { DatetimeHelper } from './Logs.types'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import type { Time } from '@/components/ui/DatePicker/DatePicker.types'
import { TimeSplitInput, withPickerTime } from '@/components/ui/DatePicker/TimeSplitInput'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { useCheckEntitlements } from '@/hooks/misc/useCheckEntitlements'
import { useTimezone } from '@/lib/datetime'
import type { ShortcutId } from '@/state/shortcuts/registry'

export type DatePickerValue = {
  to: string
  from: string
  isHelper?: boolean
  text?: string
}

const pickerDate = (timestamp: number, timezone?: string) =>
  timezone ? new TZDate(timestamp, timezone) : new Date(timestamp)

const toValidDate = (value: string, timezone?: string): Date | null => {
  if (!value) return null
  const date = pickerDate(Date.parse(value), timezone)
  return isNaN(date.getTime()) ? null : date
}

const readTime = (date: Date | null): Time => ({
  HH: String(date?.getHours() ?? 0).padStart(2, '0'),
  mm: String(date?.getMinutes() ?? 0).padStart(2, '0'),
  ss: String(date?.getSeconds() ?? 0).padStart(2, '0'),
})

const toInstant = (date: Date | null, time: Time, timezone?: string) => {
  const result = withPickerTime(pickerDate(date?.getTime() ?? Date.now(), timezone), time)
  return new Date(result.getTime()).toISOString()
}

interface LogsDatePickerProps {
  value: DatePickerValue
  helpers: DatetimeHelper[]
  onSubmit: (value: DatePickerValue) => void
  buttonTriggerProps?: ButtonProps
  popoverContentProps?: typeof PopoverContent
  hideWarnings?: boolean
  align?: 'start' | 'end' | 'center'
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Registered shortcut id whose hotkey is shown in a tooltip on the trigger
   * button. The tooltip hides while the popover is open so it doesn't sit on
   * top of the picker. Leave undefined to render no tooltip.
   */
  shortcutId?: ShortcutId
  variant?: 'popover' | 'inline' | 'report'
}

export const LogsDatePicker = ({
  onSubmit,
  helpers,
  value,
  buttonTriggerProps,
  popoverContentProps,
  hideWarnings,
  align = 'end',
  open: openProp,
  onOpenChange,
  shortcutId,
  variant = 'popover',
}: PropsWithChildren<LogsDatePickerProps>) => {
  const { timezone } = useTimezone()
  const timeZone = variant === 'report' ? timezone : undefined
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = openProp !== undefined
  const open = variant === 'inline' || (isControlled ? openProp : internalOpen)
  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next)
    onOpenChange?.(next)
  }
  const [customValue, setCustomValue] = useState('')

  const displayedHelpers = useMemo(() => {
    if (!customValue.trim()) return helpers
    const generated = generateHelpersFromInput(customValue)
    return generated ?? []
  }, [customValue, helpers])

  const [startDate, setStartDate] = useState(() => toValidDate(value.from, timeZone))
  const [endDate, setEndDate] = useState<Date | null>(
    () => toValidDate(value.to, timeZone) ?? pickerDate(Date.now(), timeZone)
  )
  const [currentMonth, setCurrentMonth] = useState(
    () => endDate ?? pickerDate(Date.now(), timeZone)
  )
  const [startTime, setStartTime] = useState(() => readTime(startDate))
  const [endTime, setEndTime] = useState(() => readTime(endDate))

  useEffect(() => {
    if (open && variant !== 'inline') return
    const from = toValidDate(value.from, timeZone)
    const to = toValidDate(value.to, timeZone) ?? pickerDate(Date.now(), timeZone)
    setCustomValue('')
    setStartDate(from)
    setEndDate(to)
    setCurrentMonth(to)
    setStartTime(readTime(from))
    setEndTime(readTime(to))
  }, [open, value.from, value.to, variant, timeZone])

  const handleHelperChange = (newValue: string) => {
    const selectedHelper = displayedHelpers.find((h) => h.text === newValue)
    if (onSubmit && selectedHelper) {
      const to = selectedHelper.calcTo()
      onSubmit({
        to,
        from: selectedHelper.calcFrom(),
        isHelper: true,
        text: selectedHelper.text,
      })
    }

    setOpen(false)
  }

  function handleDatePickerChange(dates: [from: Date | null, to: Date | null]) {
    const [from, to] = dates

    setStartDate(from)
    setEndDate(to)
  }

  // During spring-forward a wall time can normalize to a different hour.
  const invalidTime = (date: Date | null, time: Time) => {
    if (!date || !timeZone) return false
    const resolved = withPickerTime(pickerDate(date.getTime(), timeZone), time)
    return resolved.getHours() !== +time.HH || resolved.getMinutes() !== +time.mm
  }
  const skippedTime = invalidTime(startDate, startTime) || invalidTime(endDate, endTime)
  const reversed = !!(
    timeZone &&
    startDate &&
    endDate &&
    toInstant(startDate, startTime, timeZone) > toInstant(endDate, endTime, timeZone)
  )
  const timeError = skippedTime
    ? 'This time does not exist in the selected timezone.'
    : reversed
      ? 'End time must follow start time.'
      : null

  function handleApply() {
    if (timeError) return
    onSubmit({
      from: toInstant(startDate, startTime, timeZone),
      to: toInstant(endDate, endTime, timeZone),
      isHelper: false,
    })

    setOpen(false)
  }

  const [copied, setCopied] = useState(false)
  const [pasted, setPasted] = useState(false)

  useEffect(() => {
    if (copied) {
      setTimeout(() => {
        setCopied(false)
      }, 2000)
    }
  }, [copied])

  const handlePaste = useCallback(() => {
    navigator.clipboard
      .readText()
      .then((text) => {
        try {
          const json = JSON.parse(text)

          if (!json.from || !json.to) {
            console.warn('Invalid date range format in clipboard')
            return
          }

          const fromDate = toValidDate(json.from, timeZone)
          const toDate = toValidDate(json.to, timeZone)

          // Check if dates are valid
          if (!fromDate || !toDate) {
            console.warn('Invalid date values in clipboard')
            return
          }

          setStartDate(fromDate)
          setEndDate(toDate)
          setCurrentMonth(toDate)
          setStartTime(readTime(fromDate))
          setEndTime(readTime(toDate))
          setPasted(true)
        } catch (error) {
          console.warn('Failed to parse clipboard content as date range:', error)
        }
      })
      .catch((error) => {
        console.warn('Failed to read clipboard:', error)
      })
  }, [timeZone])

  const handleCopy = useCallback(() => {
    if (timeError || !startDate || !endDate) return

    copyToClipboard(
      JSON.stringify({
        from: toInstant(startDate, startTime, timeZone),
        to: toInstant(endDate, endTime, timeZone),
      })
    )

    setCopied(true)
  }, [startDate, endDate, startTime, endTime, timeZone, timeError])

  useEffect(() => {
    if (pasted) {
      setTimeout(() => {
        setPasted(false)
      }, 2000)
    }
  }, [pasted])

  useEffect(() => {
    if (open && variant !== 'inline') {
      document.addEventListener('paste', handlePaste)
      document.addEventListener('copy', handleCopy)
    }
    return () => {
      document.removeEventListener('paste', handlePaste)
      document.removeEventListener('copy', handleCopy)
    }
  }, [open, variant, handlePaste, handleCopy])

  const isLargeRange =
    Math.abs(dayjs(startDate).diff(dayjs(endDate), 'days')) >
    LOGS_LARGE_DATE_RANGE_DAYS_THRESHOLD - 1

  const { getEntitlementNumericValue } = useCheckEntitlements('log.retention_days')
  const entitledToAuditLogDays = getEntitlementNumericValue()

  const showHelperBadge = (helper?: DatetimeHelper) => {
    if (!helper) return false
    if (!entitledToAuditLogDays) return false

    const day = Math.abs(dayjs().diff(dayjs(helper.calcFrom()), 'day'))
    if (day <= entitledToAuditLogDays) return false
    return true
  }

  // Use the picker offset directly. Day.js can shift the second fall-back hour in the host zone.
  const formatReportDate = (value: string) => {
    const date = pickerDate(Date.parse(value), timeZone)
    return dayjs.utc(value).utcOffset(-date.getTimezoneOffset()).format('DD MMM, HH:mm')
  }
  const range = timeZone
    ? `${formatReportDate(value.from)} – ${formatReportDate(value.to)}`
    : formatDateRange(value.from, value.to)
  const triggerButton = (
    <PopoverTrigger asChild>
      <Button icon={<ClockIcon size={12} />} {...buttonTriggerProps}>
        {value.isHelper ? value.text : range}
      </Button>
    </PopoverTrigger>
  )

  const content = (
    <div className="flex">
      <div className="border-r p-2 flex flex-col gap-px">
        <Input
          type="text"
          placeholder="e.g. 2h, 30m, 7d"
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          className="mb-2 text-xs h-7 rounded-xs"
        />
        <RadioGroup
          onValueChange={handleHelperChange}
          value={value.isHelper ? value.text : ''}
          className="flex flex-col gap-px"
        >
          {displayedHelpers.map((helper) => (
            <Label
              key={helper.text}
              className={cn(
                '[&:has([data-state=checked])]:bg-background-overlay-hover [&:has([data-state=checked])]:text-foreground px-4 py-1.5 text-foreground-light flex items-center gap-2 hover:bg-background-overlay-hover hover:text-foreground transition-all rounded-xs text-xs w-full',
                {
                  'cursor-not-allowed pointer-events-none opacity-50': helper.disabled,
                }
              )}
            >
              <RadioGroupItem
                hidden
                key={helper.text}
                value={helper.text}
                disabled={helper.disabled}
                aria-disabled={helper.disabled}
              />
              {helper.text}
              {showHelperBadge(helper) ? (
                <LockIcon size={12} className="text-foreground-muted" />
              ) : null}
            </Label>
          ))}
          {displayedHelpers.length === 0 && (
            <p className="px-2 py-1.5 text-xs text-foreground-light w-full">
              Invalid format. Try 2h, 30m, or 7d.
            </p>
          )}
        </RadioGroup>
      </div>

      <div className="w-fit max-w-full">
        <div className="flex p-2 gap-2 items-center">
          <div className="flex grow *:grow gap-2 font-mono">
            <TimeSplitInput
              type="start"
              startTime={startTime}
              endTime={endTime}
              time={startTime}
              setTime={setStartTime}
              onPasteTimestamp={(ms) => {
                const date = pickerDate(ms, timeZone)
                setStartDate(date)
                setStartTime(readTime(date))
              }}
              setStartTime={setStartTime}
              setEndTime={setEndTime}
              startDate={startDate}
              endDate={endDate}
            />
            <TimeSplitInput
              type="end"
              startTime={startTime}
              endTime={endTime}
              time={endTime}
              setTime={setEndTime}
              onPasteTimestamp={(ms) => {
                const date = pickerDate(ms, timeZone)
                setEndDate(date)
                setEndTime(readTime(date))
              }}
              setStartTime={setStartTime}
              setEndTime={setEndTime}
              startDate={startDate}
              endDate={endDate}
            />
          </div>
          <div className="shrink">
            <ButtonTooltip
              tooltip={{
                content: {
                  text: 'Clear time range',
                },
              }}
              icon={<HistoryIcon size={14} />}
              variant="text"
              size="tiny"
              className="px-1.5"
              onClick={() => {
                setStartTime({ HH: '00', mm: '00', ss: '00' })
                setEndTime({ HH: '00', mm: '00', ss: '00' })
              }}
            ></ButtonTooltip>
          </div>
        </div>
        {timeError && (
          <p className="px-3 pb-2 text-sm text-destructive" role="alert">
            {timeError}
          </p>
        )}
        <div className="border-t">
          <Calendar
            mode="range"
            timeZone={timeZone}
            month={currentMonth}
            onMonthChange={setCurrentMonth}
            selected={{ from: startDate ?? undefined, to: endDate ?? undefined }}
            onSelect={(range) => {
              handleDatePickerChange([range?.from ?? null, range?.to ?? null])
            }}
          />
        </div>
        {isLargeRange && !hideWarnings && (
          <p className="w-0 min-w-full px-3 pt-1 pb-4 text-xs text-warning">
            Large ranges may result in memory errors for big projects.
          </p>
        )}
        <div className="flex items-center justify-end gap-2 p-2 border-t">
          {startDate && endDate ? (
            <Button
              variant="text"
              size="tiny"
              disabled={!!timeError}
              onClick={handleCopy}
              className={cn({ 'text-brand-link': copied || pasted })}
            >
              {copied ? 'Copied!' : pasted ? 'Pasted!' : 'Copy range'}
            </Button>
          ) : null}

          <Button
            onClick={() => {
              const today = pickerDate(Date.now(), timeZone)
              setCurrentMonth(today)
              setStartDate(today)
              setEndDate(today)
            }}
          >
            Today
          </Button>
          <Button variant="primary" disabled={!!timeError} onClick={handleApply}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  )

  if (variant === 'inline') return content

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {shortcutId ? (
        <ShortcutTooltip shortcutId={shortcutId} side="bottom" open={open ? false : undefined}>
          {triggerButton}
        </ShortcutTooltip>
      ) : (
        triggerButton
      )}
      {timeZone && (
        <span className="order-last flex w-full flex-wrap gap-x-2 text-xs text-foreground-light xl:order-none xl:w-auto">
          {value.isHelper && <span>{range}</span>}
          <span>{timeZone}</span>
        </span>
      )}
      <PopoverContent
        className="flex w-full p-0"
        side="bottom"
        align={align}
        {...popoverContentProps}
      >
        {open && content}
      </PopoverContent>
    </Popover>
  )
}
