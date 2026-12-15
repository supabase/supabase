import type { ReactNode } from 'react'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { formatUpdateTime, formatUpdateWindow, type UpdateHistoryRun } from './preview'

export function UpdateDetails({ update }: { update: UpdateHistoryRun }) {
  return (
    <dl className="divide-y divide-dashed divide-foreground/10">
      <HistoryField label="Notes" valueClassName="text-balance">
        {update.description}
      </HistoryField>
      <HistoryField label="Scheduled">
        {update.scheduledEnd ? (
          formatUpdateWindow(update.time, update.scheduledEnd)
        ) : (
          <HistoryTimestamp time={update.time} />
        )}
      </HistoryField>
      {update.startedAt && (
        <HistoryField label="Started">
          <HistoryTimestamp time={update.startedAt} />
        </HistoryField>
      )}
      {update.endedAt && (
        <HistoryField label="Ended">
          <HistoryTimestamp time={update.endedAt} />
        </HistoryField>
      )}
      <HistoryField label="Downtime">
        {update.downtime ? (
          <>
            {update.downtime} <span className="text-foreground-lighter">(measured)</span>
          </>
        ) : (
          'Unavailable'
        )}
      </HistoryField>
      {update.retryAt && (
        <HistoryField label="Next retry">
          <HistoryTimestamp time={update.retryAt} />
        </HistoryField>
      )}
    </dl>
  )
}

function HistoryTimestamp({ time }: { time: string }) {
  return (
    <span onClick={(event) => event.stopPropagation()}>
      <TimestampInfo
        utcTimestamp={time}
        label={formatUpdateTime(time)}
        className="text-sm"
        tabIndex={0}
      />
    </span>
  )
}

function HistoryField({
  label,
  children,
  valueClassName,
}: {
  label: string
  children: ReactNode
  valueClassName?: string
}) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
      <dt className="text-foreground-lighter">{label}</dt>
      <dd className={valueClassName}>{children}</dd>
    </div>
  )
}
