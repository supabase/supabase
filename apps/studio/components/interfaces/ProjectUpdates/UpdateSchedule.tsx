import dayjs from 'dayjs'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button, Card, CardContent, CardFooter } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { MaintenanceTimeline } from './MaintenanceTimeline'
import { formatUpdateTime, type useUpdatePreview, weekdays } from './preview'
import {
  overlapsBackup,
  isInWeeklyWindow,
  formatMinutes,
  timeToMinutes,
  maintenanceMinutes,
} from './update-window.utils'
import { UpdateWindowPicker } from './UpdateWindowPicker'
import { UpgradeToPro } from '@/components/ui/UpgradeToPro'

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

  const hasSeparateUpcomingUpdate =
    scheduledTime &&
    !isInWeeklyWindow(
      dayjs.utc(scheduledTime).day(),
      dayjs.utc(scheduledTime).format('HH:mm'),
      selectedSchedule
    )

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Update schedule</PageSectionTitle>
          <PageSectionDescription>When routine updates can start</PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        <Card>
          <CardContent className="flex flex-col gap-3">
            {canEdit ? (
              <UpdateWindowPicker value={selectedSchedule} onChange={setDraft} />
            ) : (
              <MaintenanceTimeline
                hasDailyBackup={access !== 'free'}
                start={schedule.start}
                windowLabel="Weekly update window"
                dayPicker={<span>{weekdays[schedule.day]}</span>}
                timePicker={
                  <span className="tabular-nums">
                    {schedule.start} to{' '}
                    {formatMinutes(timeToMinutes(schedule.start) + maintenanceMinutes)} UTC
                    {timeToMinutes(schedule.start) + maintenanceMinutes >= 1440 && (
                      <span> (+1 day)</span>
                    )}
                  </span>
                }
              />
            )}
            {access === 'free' && (
              <UpgradeToPro
                primaryText="Choose your update schedule"
                secondaryText="Changing the weekly window is available on Pro and above."
                featureProposition="choose your weekly update window"
                source="project-updates"
              />
            )}
            {access === 'read-only' && (
              <Admonition
                type="note"
                description="You don’t have permission to change this schedule."
              />
            )}
            {(hasChanges || hasSeparateUpcomingUpdate) && scheduledTime && (
              <p className="border-t pt-3 text-sm text-foreground-light">
                {canEdit && <span>Changes apply to future updates. </span>}
                <span>Your upcoming update remains scheduled for </span>
                <TimestampInfo
                  utcTimestamp={scheduledTime}
                  label={formatUpdateTime(scheduledTime)}
                  tabIndex={0}
                />
                <span>{canEdit ? ', unless changed above.' : '.'}</span>
              </p>
            )}
          </CardContent>
          {canEdit && (
            <CardFooter className="justify-end gap-2">
              {hasChanges && <Button onClick={() => setDraft(null)}>Cancel</Button>}
              <Button
                variant={
                  hasChanges && !overlapsBackup(selectedSchedule.start) ? 'primary' : 'default'
                }
                disabled={!hasChanges || overlapsBackup(selectedSchedule.start)}
                onClick={() => {
                  preview.patch({ schedule: selectedSchedule })
                  setDraft(null)
                  toast.success('Schedule saved')
                }}
              >
                Save
              </Button>
            </CardFooter>
          )}
        </Card>
      </PageSectionContent>
    </PageSection>
  )
}
