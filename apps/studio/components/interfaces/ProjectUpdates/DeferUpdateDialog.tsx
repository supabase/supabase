import dayjs from 'dayjs'
import { useState } from 'react'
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

import { formatUpdateTime, nextWindow, type UpdateScheduleValue } from './preview'
import { overlapsBackup } from './update-window.utils'
import { UpdateWindowPicker } from './UpdateWindowPicker'

export function DeferUpdateDialog({
  scheduledTime,
  schedule,
  onDefer,
}: {
  scheduledTime: string
  schedule: UpdateScheduleValue
  onDefer: (time: string) => void
}) {
  const [draft, setDraft] = useState<UpdateScheduleValue | null>(null)
  const selection = draft ?? schedule
  const deferredTime = nextWindow(selection, dayjs.utc(scheduledTime).endOf('day').toISOString())

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) setDraft(null)
      }}
    >
      <DialogTrigger asChild>
        <Button>Defer update</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Defer update</DialogTitle>
        </DialogHeader>
        <DialogSectionSeparator />
        <DialogSection className="flex flex-col gap-4">
          <DialogDescription>
            Move the update scheduled for {formatUpdateTime(scheduledTime)}. Your weekly schedule
            stays the same.
          </DialogDescription>
          <div className="rounded-lg border p-4">
            <UpdateWindowPicker value={selection} onChange={setDraft} after={scheduledTime} />
          </div>
          <p aria-live="polite" className="text-sm">
            This update will move to{' '}
            <TimestampInfo
              utcTimestamp={deferredTime}
              label={formatUpdateTime(deferredTime)}
              tabIndex={0}
            />
            .
          </p>
        </DialogSection>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
          <Button
            variant="primary"
            disabled={overlapsBackup(selection.start)}
            onClick={() => {
              onDefer(deferredTime)
              toast.success('Update deferred')
            }}
          >
            Defer update
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
