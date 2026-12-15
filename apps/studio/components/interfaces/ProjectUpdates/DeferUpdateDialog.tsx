import dayjs from 'dayjs'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  DialogTrigger,
} from 'ui'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { getDefaultDeferredTime } from './defer-update.utils'
import { formatUpdateTime, type UpdateScheduleValue } from './preview'
import { overlapsBackup } from './update-window.utils'
import { UpdateWindowPicker } from './UpdateWindowPicker'
import { ButtonTooltip } from '@/components/ui/ButtonTooltip'

export function DeferUpdateDialog({
  scheduledTime,
  onDefer,
  disabledReason,
}: {
  scheduledTime: string
  onDefer: (time: string) => boolean
  disabledReason?: string
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<UpdateScheduleValue | null>(null)
  const originalSchedule = {
    day: dayjs.utc(scheduledTime).day(),
    start: dayjs.utc(scheduledTime).format('HH:mm'),
  }
  const defaultTime = dayjs.utc(getDefaultDeferredTime(scheduledTime))
  const selection = draft ?? { day: defaultTime.day(), start: defaultTime.format('HH:mm') }
  const dayOffset = (selection.day - originalSchedule.day + 7) % 7
  const [hour, minute] = selection.start.split(':').map(Number)
  const deferredTime = dayjs
    .utc(scheduledTime)
    .startOf('day')
    .add(dayOffset, 'day')
    .hour(hour)
    .minute(minute)
    .toISOString()

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) setDraft(null)
      }}
    >
      <DialogTrigger asChild>
        <ButtonTooltip disabled={!!disabledReason} tooltip={{ content: { text: disabledReason } }}>
          Defer update
        </ButtonTooltip>
      </DialogTrigger>
      <DialogContent
        ref={contentRef}
        size="medium"
        tabIndex={-1}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          contentRef.current?.focus()
        }}
      >
        <DialogHeader>
          <DialogTitle>Defer update</DialogTitle>
        </DialogHeader>
        <DialogSectionSeparator />
        <DialogSection className="flex flex-col gap-4">
          <DialogDescription className="text-foreground">
            This update is currently scheduled for{' '}
            <TimestampInfo
              className="text-sm"
              utcTimestamp={scheduledTime}
              label={formatUpdateTime(scheduledTime)}
              tabIndex={0}
            />
            .
          </DialogDescription>
          <div className="rounded-lg border p-4">
            <UpdateWindowPicker
              value={selection}
              savedValue={originalSchedule}
              onChange={setDraft}
              after={scheduledTime}
            />
          </div>
          <div className="flex flex-col gap-1">
            <p aria-live="polite" className="text-sm text-foreground">
              The new start time for this particular update will be{' '}
              <TimestampInfo
                className="text-sm"
                utcTimestamp={deferredTime}
                label={formatUpdateTime(deferredTime)}
                tabIndex={0}
              />
              . Your weekly schedule will remain the same.
            </p>
          </div>
        </DialogSection>
        {disabledReason && (
          <DialogSection>
            <p role="status" className="text-sm text-foreground-light">
              {disabledReason}
            </p>
          </DialogSection>
        )}
        <DialogFooter>
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
          <Button
            variant="primary"
            disabled={
              !!disabledReason ||
              overlapsBackup(selection.start) ||
              !dayjs.utc(deferredTime).isAfter(dayjs.utc(scheduledTime))
            }
            onClick={() => {
              if (onDefer(deferredTime)) toast.success('Update deferred')
            }}
          >
            Defer update
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
