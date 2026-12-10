import { useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { formatUpdateTime, type useUpdatePreview, weekdays } from './preview'

const times = Array.from({ length: 48 }, (_, slot) => {
  const hour = String(Math.floor(slot / 2)).padStart(2, '0')
  return `${hour}:${slot % 2 === 0 ? '00' : '30'}`
})

export function UpdateSchedule({
  preview,
  scheduledTime,
}: {
  preview: ReturnType<typeof useUpdatePreview>
  scheduledTime?: string
}) {
  const [draft, setDraft] = useState<typeof preview.schedule | null>(null)
  const { schedule, access } = preview
  const selectedSchedule = draft ?? schedule
  const canEdit = access === 'editable'
  const hasChanges =
    canEdit && draft !== null && (draft.day !== schedule.day || draft.start !== schedule.start)

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Update schedule</PageSectionTitle>
          <PageSectionDescription>
            Routine updates can start during your weekly window.
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        <Card>
          <CardContent className="flex flex-col gap-3">
            {!canEdit && (
              <p className="text-sm font-medium">
                {weekdays[schedule.day]} at {schedule.start} UTC
              </p>
            )}
            {access === 'free' && (
              <p className="text-sm text-foreground-light">
                Changing the weekly window is available on Pro and above.
              </p>
            )}
            {access === 'read-only' && (
              <p className="text-sm text-foreground-light">
                You don’t have permission to change this schedule.
              </p>
            )}
            {canEdit && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select
                    value={String(selectedSchedule.day)}
                    onValueChange={(day) => setDraft({ ...selectedSchedule, day: Number(day) })}
                  >
                    <SelectTrigger aria-label="Day of week">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {weekdays.map((day, index) => (
                        <SelectItem key={day} value={String(index)}>
                          {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={selectedSchedule.start}
                    onValueChange={(start) => setDraft({ ...selectedSchedule, start })}
                  >
                    <SelectTrigger aria-label="Start time in UTC">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {times.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time} UTC
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {hasChanges && scheduledTime && (
                  <p className="text-sm text-foreground-light">
                    Your next update is already scheduled for {formatUpdateTime(scheduledTime)}. The
                    new schedule applies to later updates.
                  </p>
                )}
                {hasChanges && preview.backupOverlap && (
                  <p className="text-sm text-foreground-light">
                    This window overlaps a backup. Backups take priority and may delay an update.
                  </p>
                )}
              </>
            )}
          </CardContent>
          {canEdit && (
            <CardFooter className="justify-end gap-2">
              {hasChanges && <Button onClick={() => setDraft(null)}>Cancel</Button>}
              <Button
                variant="primary"
                disabled={!hasChanges}
                onClick={() => {
                  preview.patch({ schedule: selectedSchedule })
                  setDraft(null)
                  toast.success('Schedule saved')
                }}
              >
                Save changes
              </Button>
            </CardFooter>
          )}
        </Card>
      </PageSectionContent>
    </PageSection>
  )
}
