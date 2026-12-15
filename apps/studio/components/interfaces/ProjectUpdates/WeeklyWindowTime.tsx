import dayjs from 'dayjs'
import type { ReactElement } from 'react'
import { cn } from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

export function WeeklyWindowTime({
  start,
  end,
  label,
  className,
  tabIndex = 0,
  children,
}: {
  start: string
  end: string
  label: string
  className?: string
  tabIndex?: number
  children?: ReactElement
}) {
  const windowStart = dayjs.utc(start)
  const windowEnd = dayjs.utc(end)

  return (
    <TimestampInfo
      utcTimestamp={start}
      label={label}
      tabIndex={tabIndex}
      className={cn('text-sm', className)}
      tooltipHeader={
        <div className="flex flex-col gap-1">
          <p className="font-medium">Next weekly window</p>
          <p className="text-foreground-light">
            {windowStart.format('ddd, MMM D, YYYY')}
            {!windowStart.isSame(windowEnd, 'day') && (
              <span> to {windowEnd.format('ddd, MMM D, YYYY')}</span>
            )}
          </p>
        </div>
      }
    >
      {children}
    </TimestampInfo>
  )
}
