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
import { formatUpdateTime, nextWindow, type useUpdatePreview, weekdays } from './preview'
import {
  overlapsBackup,
  formatMinutes,
  timeToMinutes,
  maintenanceMinutes,
} from './update-window.utils'
import { UpdateWindowPicker } from './UpdateWindowPicker'
import { UpgradeToPro } from '@/components/ui/UpgradeToPro'

export function UpdateSchedule({ preview }: { preview: ReturnType<typeof useUpdatePreview> }) {
  const [draft, setDraft] = useState<typeof preview.schedule | null>(null)
  const { schedule, access } = preview
  const selectedSchedule = draft ?? schedule
  const nextWeeklyWindow = nextWindow(selectedSchedule, new Date().toISOString())
  const canEdit = access === 'editable'
  const hasChanges =
    canEdit && draft !== null && (draft.day !== schedule.day || draft.start !== schedule.start)

  return (
    <PageSection role="region" aria-label="Update schedule">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Update schedule</PageSectionTitle>
          <PageSectionDescription>When future routine updates will start.</PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent className="flex flex-col gap-3">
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
        {canEdit && preview.isPendingUpdateLocked && preview.pendingUpdate && (
          <Admonition
            type="note"
            description={
              <p>
                The upcoming update is being prepared and remains scheduled for{' '}
                <TimestampInfo
                  utcTimestamp={preview.pendingUpdate.time}
                  label={formatUpdateTime(preview.pendingUpdate.time)}
                  className="text-sm"
                  tabIndex={0}
                />
                . Schedule changes apply to later updates.
              </p>
            }
          />
        )}
        <Card>
          <CardContent>
            {canEdit ? (
              <UpdateWindowPicker
                value={selectedSchedule}
                savedValue={schedule}
                onChange={setDraft}
              />
            ) : (
              <MaintenanceTimeline
                hasDailyBackup={access !== 'free'}
                start={schedule.start}
                windowLabel="Weekly update window"
                dayPicker={<span>{weekdays[schedule.day]}</span>}
                timePicker={
                  <span>
                    {`${schedule.start} to ${formatMinutes(timeToMinutes(schedule.start) + maintenanceMinutes)} UTC${timeToMinutes(schedule.start) + maintenanceMinutes >= 1440 ? ' (+1 day)' : ''}`}
                  </span>
                }
              />
            )}
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="min-w-0 flex-1 text-sm text-foreground-light">
              <span>Next weekly window:</span>{' '}
              <TimestampInfo
                utcTimestamp={nextWeeklyWindow}
                label={formatUpdateTime(nextWeeklyWindow)}
                className="text-sm"
                tabIndex={0}
              />
              .
            </p>
            {canEdit && (
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <Button
                  className={!hasChanges ? 'invisible' : undefined}
                  disabled={!hasChanges}
                  onClick={() => setDraft(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant={
                    hasChanges && !overlapsBackup(selectedSchedule.start) ? 'primary' : 'default'
                  }
                  disabled={!hasChanges || overlapsBackup(selectedSchedule.start)}
                  onClick={() => {
                    preview.saveSchedule(selectedSchedule)
                    setDraft(null)
                    toast.success('Schedule saved')
                  }}
                >
                  Save
                </Button>
              </div>
            )}
          </CardFooter>
        </Card>
      </PageSectionContent>
    </PageSection>
  )
}
