import { Postgres } from 'icons'
import { ArrowRightIcon, CalendarClockIcon, LoaderCircleIcon, ShieldCheckIcon } from 'lucide-react'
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
  CardFooter,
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
  isUpdateInProgress,
  formatUpdateTime,
  formatUpdateWindow,
  nextWindow,
  previewWindowEnd,
  type getUpdatePreview,
  type useUpdatePreview,
} from './preview'

export function UpcomingUpdate({
  preview,
  update,
  combined,
  preferMajorUpgrade = false,
}: {
  preview: ReturnType<typeof useUpdatePreview>
  update: ReturnType<typeof getUpdatePreview>
  combined: boolean
  preferMajorUpgrade?: boolean
}) {
  const UpdateHeading = combined ? 'h2' : 'h3'
  const canManage = preview.access === 'editable' && preview.scenario === 'scheduled'
  const nextAttempt = update && nextWindow(preview.schedule, update.time)
  const isRunning = isUpdateInProgress(preview.scenario)
  const nextWeeklyWindow = !update ? nextWindow(preview.schedule, new Date().toISOString()) : null

  const versions = update?.postgresVersions
  const UpdateIcon = versions ? Postgres : ShieldCheckIcon
  const scope = versions
    ? 'This minor update includes operating system security patches.'
    : 'Patches OpenSSL on the database host.'

  return (
    <PageSection>
      {!combined && (
        <PageSectionMeta>
          <PageSectionSummary>
            <PageSectionTitle>Upcoming update</PageSectionTitle>
          </PageSectionSummary>
        </PageSectionMeta>
      )}
      <PageSectionContent>
        <Card>
          {update ? (
            <>
              <CardContent className="flex items-start gap-4 py-6">
                <div className="hidden size-14 shrink-0 items-center justify-center rounded-xl border border-brand-400 bg-brand-200 @sm:flex">
                  <UpdateIcon aria-hidden className="size-8 text-brand-600" strokeWidth={1.5} />
                </div>
                <div className="min-w-0 space-y-2">
                  <Badge variant={preview.scenario === 'failed' ? 'destructive' : 'default'}>
                    {isRunning && (
                      <LoaderCircleIcon aria-hidden className="size-3 motion-safe:animate-spin" />
                    )}
                    {update.status}
                  </Badge>
                  <UpdateHeading className="flex flex-wrap items-baseline gap-x-2 text-2xl font-medium tracking-tight">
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
                  </UpdateHeading>
                  <p className="text-sm text-foreground-light text-balance">
                    {`${scope} ${update.description}`}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="flex-wrap justify-between gap-3 bg-surface-200/50">
                <div className="flex items-center gap-2">
                  <CalendarClockIcon aria-hidden className="size-4 text-foreground-lighter" />
                  <TimestampInfo
                    utcTimestamp={update.time}
                    tabIndex={0}
                    label={
                      isRunning
                        ? `Started ${formatUpdateTime(update.time)}`
                        : formatUpdateTime(update.time)
                    }
                  />
                </div>
                {canManage && (
                  <div className="flex shrink-0 flex-wrap gap-2">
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
            </>
          ) : (
            <CardContent className="flex flex-col gap-1">
              <p className="text-sm font-medium">No updates scheduled</p>
              {nextWeeklyWindow && (
                <p className="text-sm text-foreground-light">
                  Next weekly window ·{' '}
                  {formatUpdateWindow(
                    nextWeeklyWindow,
                    previewWindowEnd(nextWeeklyWindow, preview.access)
                  )}
                </p>
              )}
            </CardContent>
          )}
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
