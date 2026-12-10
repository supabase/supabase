import dayjs from 'dayjs'
import type { ReactElement, ReactNode } from 'react'
import {
  Badge,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  DialogTrigger,
} from 'ui'

import { formatUpdateTime, type UpdateHistoryRun } from './preview'

export function UpdateDetails({
  update,
  trigger,
}: {
  update: UpdateHistoryRun
  trigger: ReactElement
}) {
  const start = dayjs.utc(update.time)
  const end = update.scheduledEnd ? dayjs.utc(update.scheduledEnd) : undefined
  let scheduledWindow = formatUpdateTime(update.time)
  if (end) {
    scheduledWindow = start.isSame(end, 'day')
      ? `${start.format('MMM D, YYYY [at] HH:mm')} to ${end.format('HH:mm [UTC]')}`
      : `${scheduledWindow} to ${formatUpdateTime(end.toISOString())}`
  }

  return (
    <Dialog>
      <DialogTrigger asChild type={undefined}>
        {trigger}
      </DialogTrigger>
      <DialogContent size="small">
        <DialogHeader>
          <DialogTitle>{update.title}</DialogTitle>
        </DialogHeader>
        <DialogSectionSeparator />
        <DialogSection className="space-y-4">
          <DialogDescription>{update.description}</DialogDescription>
          <dl className="space-y-3">
            <HistoryField label="Status">
              <Badge variant={update.status === 'Failed' ? 'destructive' : 'success'}>
                {update.status}
              </Badge>
            </HistoryField>
            <HistoryField label={end ? 'Scheduled window' : 'Scheduled for'}>
              {scheduledWindow}
            </HistoryField>
            {update.startedAt && (
              <HistoryField label="Started">{formatUpdateTime(update.startedAt)}</HistoryField>
            )}
            {update.endedAt && (
              <HistoryField label="Ended">{formatUpdateTime(update.endedAt)}</HistoryField>
            )}
            <HistoryField label="Measured downtime">
              {update.downtime ?? 'Unavailable'}
            </HistoryField>
          </dl>
        </DialogSection>
      </DialogContent>
    </Dialog>
  )
}

function HistoryField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-3 items-baseline gap-3 text-sm">
      <dt className="text-foreground-light">{label}</dt>
      <dd className="col-span-2">{children}</dd>
    </div>
  )
}
