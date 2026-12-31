import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useFeatureFlags } from 'common'
import { useEffect, useState } from 'react'
import { Button } from 'ui'
import { z } from 'zod'

import { usePipelineCreationPreview } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { PipelineCreationFlow } from '@/components/interfaces/Database/Replication/CreatePipeline/PipelineCreationFlow'
import { PIPELINE_CREATION_STEP_IDS } from '@/components/interfaces/Database/Replication/CreatePipeline/PipelineCreationFlow.constants'
import { PipelineCreationHeader } from '@/components/interfaces/Database/Replication/CreatePipeline/PipelineCreationHeader'
import { PipelineCreationSkeleton } from '@/components/interfaces/Database/Replication/CreatePipeline/PipelineCreationSkeleton'
import { usePipelineCreationSourceAvailability } from '@/components/interfaces/Database/Replication/CreatePipeline/usePipelineCreationSourceAvailability'
import {
  useIsPipelinesBigQueryEnabled,
  useIsPipelinesClickHouseEnabled,
  useIsPipelinesDuckLakeEnabled,
  useIsPipelinesSnowflakeEnabled,
} from '@/components/interfaces/Database/Replication/useIsPipelinesEnabled'
import { QuarantinedState } from '@/components/layouts/ProjectLayout/QuarantinedState'
import { AlertError } from '@/components/ui/AlertError'
import { projectQuarantineQueryOptions } from '@/data/projects/project-quarantine-query'
import { useHighAvailability } from '@/hooks/misc/useHighAvailability'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { withAuth } from '@/hooks/misc/withAuth'
import { isAbsoluteUrl, splitInternalUrl } from '@/lib/internal-url'
import { searchEnum } from '@/lib/search-params'

const pipelineCreationSearchSchema = z.object({
  step: searchEnum(PIPELINE_CREATION_STEP_IDS),
})

export const Route = createFileRoute('/project/$ref/database/pipelines/new')({
  validateSearch: pipelineCreationSearchSchema,
  staticData: { skipProjectLayout: true, skipDatabaseLayout: true },
  component: PipelineCreationRoute,
})

const PipelineCreationPageWithAuth = withAuth(PipelineCreationPage)

function PipelineCreationRoute() {
  return <PipelineCreationPageWithAuth />
}

function PipelineCreationPage() {
  const { ref } = Route.useParams()
  const navigate = useNavigate()
  const { hasLoaded } = useFeatureFlags()
  const { isPending: isOrganizationPending } = useSelectedOrganizationQuery()
  const { data: project } = useSelectedProjectQuery()
  const { data: isQuarantined = false } = useQuery(
    projectQuarantineQueryOptions({ projectRef: ref })
  )
  const { isEnabled, isLoading } = usePipelineCreationPreview()
  const { isHighAvailability, isPending } = useHighAvailability()
  const canUseReplication = useIsFeatureEnabled('database:replication')

  const bigQuery = useIsPipelinesBigQueryEnabled()
  const duckLake = useIsPipelinesDuckLakeEnabled()
  const snowflake = useIsPipelinesSnowflakeEnabled()
  const clickHouse = useIsPipelinesClickHouseEnabled()

  const [admittedProjectRef, setAdmittedProjectRef] = useState<string>()

  const isProjectAccessLoading =
    isLoading ||
    (isEnabled &&
      (!hasLoaded || isOrganizationPending || (isPending && ref !== admittedProjectRef)))

  const canAccessFlow = isEnabled && !isHighAvailability && canUseReplication

  const {
    hasSource,
    isPending: isSourceAvailabilityPending,
    error: sourceAvailabilityError,
    retry: retrySourceAvailability,
  } = usePipelineCreationSourceAvailability({
    projectRef: ref,
    enabled: !isProjectAccessLoading && canAccessFlow,
  })

  const isAccessLoading = isProjectAccessLoading || isSourceAvailabilityPending
  const canOpenFlow = canAccessFlow && hasSource

  // A project lookup retry must not discard an open wizard's form.
  if (canOpenFlow && ref !== admittedProjectRef) setAdmittedProjectRef(ref)

  useEffect(() => {
    if (!isQuarantined && !isAccessLoading && !canOpenFlow && !sourceAvailabilityError) {
      void navigate({
        to: '/project/$ref/database/pipelines',
        params: { ref },
        search: isEnabled ? undefined : { destinationType: 'BigQuery' },
        replace: true,
      })
    }
  }, [
    isQuarantined,
    isAccessLoading,
    canOpenFlow,
    sourceAvailabilityError,
    isEnabled,
    ref,
    navigate,
  ])

  const handleClose = () => {
    void navigate({
      to: '/project/$ref/database/pipelines',
      params: { ref },
    })
  }
  // header links resolve to absolute URLs: keep same-app ones as client-side navigations

  const handleNavigate = (href: string) => {
    const { to, search, hash } = splitInternalUrl(href)
    if (isAbsoluteUrl(to)) {
      void navigate({ href: to })
      return
    }
    void navigate({ to, search: search ?? {}, hash: hash ?? '' })
  }

  let statusMessage = ''
  if (isQuarantined) statusMessage = 'This project is quarantined'
  else if (isAccessLoading) statusMessage = 'Loading pipeline creation…'
  else if (sourceAvailabilityError) statusMessage = 'Pipeline sources unavailable'
  else if (!canOpenFlow) statusMessage = 'Opening Pipelines…'

  const status = (
    <p role="status" aria-label="Pipeline creation status" className="sr-only">
      {statusMessage}
    </p>
  )

  // This route skips `ProjectLayout`, which shows the quarantine everywhere else
  if (isQuarantined) {
    return (
      <>
        {status}
        <div className="flex min-h-screen flex-col bg-dash-sidebar">
          <title>New Pipeline | Supabase</title>
          <PipelineCreationHeader onClose={handleClose} onNavigate={handleNavigate} />
          <main className="flex-1">
            <QuarantinedState projectRef={ref} projectName={project?.name ?? ref} />
          </main>
        </div>
      </>
    )
  }

  if (isAccessLoading || !canOpenFlow) {
    return (
      <>
        {status}
        <div className="flex min-h-screen flex-col bg-dash-sidebar">
          <title>New Pipeline | Supabase</title>
          <PipelineCreationHeader onClose={handleClose} onNavigate={handleNavigate} />
          <main className="flex-1">
            {isAccessLoading && <PipelineCreationSkeleton />}
            {sourceAvailabilityError && (
              <div className="mx-auto w-full max-w-[760px] px-6 py-8">
                <AlertError
                  error={sourceAvailabilityError}
                  subject="Failed to retrieve pipeline sources"
                  showInstructions={false}
                  hideContactSupport
                  projectRef={ref}
                  additionalActions={
                    <Button onClick={() => void retrySourceAvailability()}>Retry</Button>
                  }
                />
              </div>
            )}
            {!isAccessLoading && !sourceAvailabilityError && (
              <p className="mx-auto w-full max-w-[760px] px-6 py-8">Returning to Pipelines…</p>
            )}
          </main>
        </div>
      </>
    )
  }
  return (
    <>
      {status}
      <title>New Pipeline | Supabase</title>
      <PipelineCreationFlow
        key={ref}
        availableDestinations={[
          ...(bigQuery ? ['BigQuery' as const] : []),
          ...(duckLake ? ['DuckLake' as const] : []),
          ...(snowflake ? ['Snowflake' as const] : []),
          ...(clickHouse ? ['ClickHouse' as const] : []),
        ]}
        onClose={handleClose}
      />
    </>
  )
}
