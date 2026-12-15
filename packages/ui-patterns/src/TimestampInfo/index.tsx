'use client'

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { useState, type ReactElement, type ReactNode } from 'react'
import { cn, copyToClipboard, Separator, Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import { useTimestampInfoContext } from './TimestampInfoProvider'

export { TimestampInfoProvider } from './TimestampInfoProvider'

dayjs.extend(relativeTime)
dayjs.extend(utc)
dayjs.extend(timezone)

const unixMicroToIsoTimestamp = (unix: string | number): string => {
  return dayjs.unix(Number(unix) / 1000 / 1000).toISOString()
}

const isUnixMicro = (unix: string | number): boolean => {
  const digitLength = String(unix).length === 16
  const isNum = !Number.isNaN(Number(unix))
  return isNum && digitLength
}

type TimestampFormatter = {
  utcTimestamp: string | number
  format?: string
  /**
   * IANA timezone to render the timestamp in. When omitted, falls back to the
   * browser's local timezone (preserving the historical default).
   */
  timezone?: string
}

export const timestampLocalFormatter = ({ utcTimestamp, format, timezone }: TimestampFormatter) => {
  const timestamp = isUnixMicro(utcTimestamp) ? unixMicroToIsoTimestamp(utcTimestamp) : utcTimestamp
  const base = dayjs.utc(timestamp)
  const localised = timezone ? base.tz(timezone) : base.local()
  return localised.format(format)
}

const timestampUtcFormatter = ({ utcTimestamp, format }: TimestampFormatter) => {
  const timestamp = isUnixMicro(utcTimestamp) ? unixMicroToIsoTimestamp(utcTimestamp) : utcTimestamp
  return dayjs.utc(timestamp).format(format)
}

const timestampRelativeFormatter = ({ utcTimestamp }: TimestampFormatter) => {
  const timestamp = isUnixMicro(utcTimestamp) ? unixMicroToIsoTimestamp(utcTimestamp) : utcTimestamp
  return dayjs.utc(timestamp).fromNow()
}

/**
 * TimestampInfo component displays a timestamp with a tooltip showing various time formats.
 * @param {string|number} props.utcTimestamp - UTC timestamp value. Can be either:
 *   - ISO 8601 string (e.g., "2024-01-01T00:00:00Z")
 *   - Unix microseconds (16-digit number)
 * @param {string} [props.format="DD MMM  HH:mm:ss"] - Display format for the timestamp (using dayjs format)
 * @returns {JSX.Element} Timestamp display with tooltip showing UTC, local, relative, and raw timestamp values
 */
export const TimestampInfo = ({
  utcTimestamp,
  className,
  displayAs = 'local',
  format = 'DD MMM YY HH:mm:ss',
  labelFormat = 'DD MMM YY HH:mm:ss',
  label,
  tabIndex,
  timezone: timezoneProp,
  tooltipHeader,
  children,
}: {
  className?: string
  /** Custom tooltip trigger, such as a timeline window. */
  children?: ReactElement
  /** Context displayed above the standard timestamp details, separated by a divider. */
  tooltipHeader?: ReactNode
  utcTimestamp: string | number
  displayAs?: 'local' | 'utc'
  format?: string
  labelFormat?: string
  label?: string
  tabIndex?: number
  /**
   * IANA timezone to render the timestamp in. When omitted the component
   * falls back to the value supplied by `TimestampInfoProvider`, then to the
   * browser's local timezone.
   */
  timezone?: string
}) => {
  const { timezone: timezoneFromContext } = useTimestampInfoContext()
  const effectiveTimezone = timezoneProp ?? timezoneFromContext
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const local = timestampLocalFormatter({ utcTimestamp, format, timezone: effectiveTimezone })
  const browserLocal = timestampLocalFormatter({ utcTimestamp, format })
  const utc = timestampUtcFormatter({ utcTimestamp, format })
  const relative = timestampRelativeFormatter({ utcTimestamp })
  const localTimezone = effectiveTimezone ?? browserTimezone
  // Show the browser timezone as a separate row whenever the user has
  // overridden it via the picker, so they don't lose context for "what time
  // is it where I am" while reading logs in another timezone.
  const showBrowserRow = !!effectiveTimezone && effectiveTimezone !== browserTimezone

  const TooltipRow = ({ label, value }: { label: string; value: string }) => {
    const [copied, setCopied] = useState(false)

    return (
      <div
        onPointerDown={(e) => {
          e.stopPropagation()
        }}
        onMouseDown={(e) => {
          e.stopPropagation()
        }}
        onClick={(e) => {
          e.stopPropagation()
          e.preventDefault()
          copyToClipboard(value, () => {
            setCopied(true)
            setTimeout(() => {
              setCopied(false)
            }, 1000)
          })
        }}
        className={cn(
          'relative cursor-pointer grid grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] gap-x-2 hover:bg-muted px-2 py-1 group',
          { 'bg-muted': copied }
        )}
      >
        <div className="min-w-0 flex items-center text-left">
          <p className="truncate text-foreground-lighter">{label}</p>
        </div>
        <span aria-hidden className="min-w-2 self-center border-t border-dotted border-default" />
        <div className="relative min-w-0 text-right">
          {copied && (
            <span className="flex items-center justify-end w-full absolute inset-0 text-success">
              Copied
            </span>
          )}
          <span
            className={cn('block break-words text-right', {
              invisible: copied,
            })}
          >
            {value}
          </span>
        </div>
      </div>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger
        asChild
        className={
          children
            ? undefined
            : cn(
                'cursor-help text-xs underline decoration-dotted decoration-foreground-muted/50 underline-offset-4 transition-colors hover:decoration-foreground-muted',
                className
              )
        }
      >
        {children ?? (
          <span tabIndex={tabIndex}>
            {label
              ? label
              : displayAs === 'local'
                ? timestampLocalFormatter({
                    utcTimestamp,
                    format: labelFormat,
                    timezone: effectiveTimezone,
                  })
                : timestampUtcFormatter({ utcTimestamp, format: labelFormat })}
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent
        side="top"
        collisionPadding={8}
        className="font-sans tabular-nums p-0 py-1 w-max min-w-[min(20rem,var(--radix-tooltip-content-available-width))] max-w-[var(--radix-tooltip-content-available-width)]"
      >
        {tooltipHeader && (
          <>
            <div className="px-2 py-2">{tooltipHeader}</div>
            <Separator className="my-1" />
          </>
        )}
        <TooltipRow label="UTC" value={utc} />
        <TooltipRow label={localTimezone} value={local} />
        {showBrowserRow && <TooltipRow label={browserTimezone} value={browserLocal} />}
        <TooltipRow label="Relative" value={relative} />
        <TooltipRow label="Timestamp" value={String(utcTimestamp)} />
      </TooltipContent>
    </Tooltip>
  )
}
