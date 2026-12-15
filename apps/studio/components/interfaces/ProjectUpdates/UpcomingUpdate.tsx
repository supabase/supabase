import { Postgres } from 'icons'
import { ArrowRightIcon, CalendarClockIcon, ClockIcon, ShieldCheckIcon } from 'lucide-react'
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
  Button,
  Card,
  CardContent,
  CardFooter,
  cn,
} from 'ui'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { DeferUpdateDialog } from './DeferUpdateDialog'
import {
  isUpdateInProgress,
  formatUpdateTime,
  formatUpdateWindow,
  nextWindow,
  previewWindowEnd,
  type getUpdatePreview,
  type useUpdatePreview,
} from './preview'
import { getUpdateStatusVariant, UpdateStatus } from './UpdateStatus'

export function UpcomingUpdate({
  preview,
  update,
  preferMajorUpgrade = false,
}: {
  preview: ReturnType<typeof useUpdatePreview>
  update: ReturnType<typeof getUpdatePreview>
  preferMajorUpgrade?: boolean
}) {
  const canManage = preview.access === 'editable' && preview.scenario === 'scheduled'
  const isRunning = isUpdateInProgress(preview.scenario)

  if (!update) {
    const nextWeeklyWindow = nextWindow(preview.schedule, new Date().toISOString())
    const windowEnd = previewWindowEnd(nextWeeklyWindow, preview.access)
    return (
      <PageSection>
        <PageSectionContent>
          <EmptyStatePresentational
            icon={ClockIcon}
            title="No updates scheduled"
            description={
              <>
                Updates may start in your next weekly window: <br />
                <TimestampInfo
                  utcTimestamp={nextWeeklyWindow}
                  className="text-sm"
                  tabIndex={0}
                  label={formatUpdateWindow(nextWeeklyWindow, windowEnd)}
                />
              </>
            }
          />
        </PageSectionContent>
      </PageSection>
    )
  }

  const iconStyle = {
    default: { container: 'border-primary/20 bg-primary/10', icon: 'text-primary' },
    warning: { container: 'border-warning/20 bg-warning/10', icon: 'text-warning' },
    destructive: { container: 'border-destructive/20 bg-destructive/10', icon: 'text-destructive' },
    success: { container: 'border-brand/20 bg-brand/10', icon: 'text-brand' },
  }[getUpdateStatusVariant(preview.scenario)]
  const versions = update.postgresVersions
  const UpdateIcon = versions ? Postgres : ShieldCheckIcon
  const scope = versions
    ? 'This minor update includes operating system security patches.'
    : 'Patches OpenSSL on the database host.'

  return (
    <PageSection>
      <PageSectionContent>
        <Card>
          <CardContent className="flex items-start gap-4 py-6">
            <div
              className={cn(
                'hidden size-14 shrink-0 items-center justify-center rounded-xl border @sm:flex',
                iconStyle.container
              )}
            >
              <UpdateIcon aria-hidden className={cn('size-8', iconStyle.icon)} strokeWidth={1} />
            </div>
            <div className="min-w-0 space-y-2">
              <UpdateStatus
                scenario={preview.scenario}
                status={update.status}
                className="text-xs"
              />
              <h2 className="flex flex-wrap items-baseline gap-x-2 text-2xl font-medium tracking-tight">
                {versions ? (
                  <>
                    Postgres <span className="text-foreground-light">{versions.from}</span>
                    <ArrowRightIcon
                      aria-hidden
                      className="size-5 self-center text-foreground-lighter"
                    />
                    <span className="sr-only">to</span> {versions.to}
                  </>
                ) : (
                  update.title
                )}
              </h2>
              <p className="text-sm text-foreground-light text-balance">
                {`${scope} ${update.description}`}
              </p>
            </div>
          </CardContent>
          <CardFooter className="flex-wrap justify-between gap-3 bg-surface-200/50">
            <div className="flex items-center gap-2">
              <CalendarClockIcon aria-hidden className="size-4 text-foreground-lighter" />
              <span className="text-xs">
                {isRunning && <span>Started </span>}
                <TimestampInfo
                  utcTimestamp={update.time}
                  tabIndex={0}
                  label={formatUpdateTime(update.time)}
                />
              </span>
            </div>
            {canManage && (
              <div className="flex shrink-0 flex-wrap gap-2">
                {!preview.deferTo && (
                  <DeferUpdateDialog
                    scheduledTime={update.time}
                    disabledReason={
                      preview.isPendingUpdateLocked
                        ? 'This update is being prepared and can no longer be deferred.'
                        : undefined
                    }
                    onDefer={preview.deferUpdate}
                  />
                )}
                <UpdateConfirmation
                  title="Apply update now"
                  label="Apply now"
                  triggerVariant={preferMajorUpgrade ? 'default' : 'primary'}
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
          </CardFooter>
        </Card>
      </PageSectionContent>
    </PageSection>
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
  triggerVariant?: 'primary' | 'default'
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
