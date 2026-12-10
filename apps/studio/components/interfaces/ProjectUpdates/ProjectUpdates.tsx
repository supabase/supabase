import { ChevronRightIcon } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Badge,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import {
  exampleHistory,
  formatUpdateTime,
  getUpdatePreview,
  nextWindow,
  type UpdateHistoryRun,
  useUpdatePreview,
} from './preview'
import { UpdateDetails } from './UpdateDetails'
import { UpdateSchedule } from './UpdateSchedule'

export function ProjectUpdates({ projectRef }: { projectRef: string }) {
  const preview = useUpdatePreview(projectRef)
  const update = getUpdatePreview(preview, projectRef)
  const canManage = preview.access === 'editable' && preview.scenario === 'scheduled'
  const nextAttempt = update && nextWindow(preview.schedule, update.time)
  const history = preview.emptyHistory ? [] : exampleHistory
  const latestRun = getUpdatePreview({ scenario: 'scheduled' }, projectRef)
  const hasFinished = ['completed', 'retry', 'failed'].includes(preview.scenario)
  const runs =
    hasFinished && latestRun
      ? [
          {
            ...latestRun,
            status: preview.scenario === 'completed' ? 'Completed' : 'Failed',
            description:
              update?.description ?? 'Updated Postgres and installed operating system patches.',
          },
          ...history,
        ]
      : history

  return (
    <>
      <PageSection id="upcoming-update">
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>Upcoming update</PageSectionTitle>
          </PageSectionSummary>
        </PageSectionMeta>
        <PageSectionContent>
          <Card>
            <CardContent className="flex flex-col gap-3">
              {update ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium">{update.title}</h3>
                    <Badge variant={preview.scenario === 'failed' ? 'destructive' : 'default'}>
                      {update.status}
                    </Badge>
                  </div>
                  <TimestampInfo utcTimestamp={update.time} label={formatUpdateTime(update.time)} />
                  <p className="text-sm text-foreground-light">{update.description}</p>
                  {canManage && (
                    <div className="flex flex-wrap gap-2">
                      {!preview.deferTo && nextAttempt && (
                        <UpdateConfirmation
                          title="Defer update"
                          description={`This update will move to ${formatUpdateTime(nextAttempt)}.`}
                          onConfirm={() => {
                            preview.patch({ deferTo: nextAttempt })
                            toast.success('Update deferred')
                          }}
                        />
                      )}
                      <UpdateConfirmation
                        title="Apply update now"
                        label="Apply now"
                        triggerVariant="primary"
                        description="Supabase will start this update immediately. Your project may be briefly unavailable."
                        onConfirm={() =>
                          preview.patch({
                            scenario: 'running',
                            deferTo: undefined,
                            startedAt: new Date().toISOString(),
                          })
                        }
                      />
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-foreground-light">No updates scheduled.</p>
              )}
            </CardContent>
          </Card>
        </PageSectionContent>
      </PageSection>

      <UpdateSchedule
        key={preview.access}
        preview={preview}
        scheduledTime={preview.scenario === 'scheduled' ? update?.time : undefined}
      />

      <PageSection id="history">
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>History</PageSectionTitle>
          </PageSectionSummary>
        </PageSectionMeta>
        <PageSectionContent>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Update</TableHead>
                  <TableHead>Started (UTC)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-1">
                    <span className="sr-only">Details</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.length === 0 && (
                  <TableRow className="[&>td]:hover:bg-inherit">
                    <TableCell colSpan={4}>No update history yet.</TableCell>
                  </TableRow>
                )}
                {runs.map((run) => (
                  <UpdateHistoryRow key={run.time} run={run} />
                ))}
              </TableBody>
            </Table>
          </Card>
        </PageSectionContent>
      </PageSection>
    </>
  )
}

function UpdateConfirmation({
  title,
  label = title,
  description,
  triggerVariant,
  onConfirm,
}: {
  title: string
  label?: string
  description: string
  triggerVariant?: 'primary'
  onConfirm: () => void
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={triggerVariant}>{label}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{label}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function UpdateHistoryRow({ run }: { run: UpdateHistoryRun }) {
  return (
    <UpdateDetails
      update={run}
      trigger={
        <TableRow
          className="relative cursor-pointer focus-inset"
          tabIndex={0}
          onKeyDown={(event) => {
            if (
              event.target === event.currentTarget &&
              (event.key === 'Enter' || event.key === ' ')
            ) {
              event.preventDefault()
              event.currentTarget.click()
            }
          }}
        >
          <TableCell>{run.title}</TableCell>
          <TableCell>
            {run.startedAt ? (
              <span onClick={(event) => event.stopPropagation()}>
                <TimestampInfo
                  className="text-sm"
                  utcTimestamp={run.startedAt}
                  displayAs="utc"
                  labelFormat="MMM D, HH:mm"
                  tabIndex={0}
                />
              </span>
            ) : (
              'Unavailable'
            )}
          </TableCell>
          <TableCell>
            <Badge variant={run.status === 'Failed' ? 'destructive' : 'success'}>
              {run.status}
            </Badge>
          </TableCell>
          <TableCell className="w-1">
            <ChevronRightIcon aria-hidden size={14} className="text-foreground-muted/60" />
          </TableCell>
        </TableRow>
      }
    />
  )
}
