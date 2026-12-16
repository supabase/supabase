import { useQuery } from '@tanstack/react-query'
import { useParams } from 'common'
import { Loader2Icon } from 'lucide-react'
import { AWS_REGIONS } from 'shared-data'
import { Button } from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { AlertError } from '@/components/ui/AlertError'
import { RegionFlag } from '@/components/ui/RegionFlag'
import { replicationClustersQueryOptions } from '@/data/replication/clusters-query'
import { IS_STAGING_OR_LOCAL } from '@/lib/constants'

export const PIPELINE_REGION = IS_STAGING_OR_LOCAL
  ? AWS_REGIONS.SOUTHEAST_ASIA
  : AWS_REGIONS.CENTRAL_EU

export const PipelineRegionField = ({
  clusterId,
  databaseRegion,
  isPreparing = false,
  isEditing = false,
  isFieldHidden = false,
  error,
  onRetry,
  isRetrying = false,
}: {
  clusterId?: string
  databaseRegion?: string
  isPreparing?: boolean
  isEditing?: boolean
  /** Hide the field but still surface `error` */
  isFieldHidden?: boolean
  /** Set when preparing the pipeline region failed; renders an alert with a Retry action */
  error?: { message: string } | null
  onRetry?: () => void
  isRetrying?: boolean
}) => {
  const { ref: projectRef } = useParams()
  const cluster = usePipelineRegion(clusterId)

  let description: string | undefined
  if (isEditing) {
    description = 'Where this pipeline runs. You cannot change its region here.'
  } else if (databaseRegion && cluster?.region_code) {
    description = 'Selected automatically based on your database region.'
    if (databaseRegion !== cluster.region_code) {
      const regionName = cluster.region_name || cluster.region_code
      description = `Pipelines is not yet available in your database region (${databaseRegion}), so this pipeline uses ${regionName}.`
    }
  }

  return (
    <>
      {!isFieldHidden && (
        <FormItemLayout
          isReactForm={false}
          layout="horizontal"
          label="Pipeline region"
          description={description}
        >
          <PipelineRegionDisplay
            cluster={cluster}
            isPreparing={isPreparing}
            fallbackRegion={isEditing ? undefined : PIPELINE_REGION}
          />
        </FormItemLayout>
      )}
      {error && (
        <AlertError
          error={error}
          subject="Couldn’t set up your pipeline in this region"
          showInstructions={false}
          hideContactSupport
          projectRef={projectRef}
          additionalActions={
            <Button type="button" loading={isRetrying} onClick={onRetry}>
              Retry
            </Button>
          }
        />
      )}
    </>
  )
}

const usePipelineRegion = (selectedClusterId: string | undefined) => {
  const { data } = useQuery(replicationClustersQueryOptions())
  const clusterId = selectedClusterId ?? data?.default_cluster_id
  return data?.regions.find((item) => item.cluster_id === clusterId)
}

const PipelineRegionDisplay = ({
  cluster,
  isPreparing = false,
  fallbackRegion,
}: {
  cluster: ReturnType<typeof usePipelineRegion>
  isPreparing?: boolean
  fallbackRegion?: typeof PIPELINE_REGION
}) => {
  const regionCode = cluster ? cluster.region_code : fallbackRegion?.code
  const regionName =
    cluster?.region_name || fallbackRegion?.displayName || regionCode || 'Unavailable'

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="flex h-9 min-w-0 items-center gap-x-2 rounded-md border bg-surface-200 px-3 text-sm"
    >
      {regionCode && <RegionFlag className="w-5 shrink-0" region={regionCode} />}
      <span className="min-w-0 truncate text-foreground">{regionName}</span>
      {regionCode && regionCode !== regionName && (
        <span className="shrink-0 font-mono text-xs text-foreground-lighter">{regionCode}</span>
      )}
      <span aria-hidden="true" className="ml-auto flex size-4 shrink-0 items-center justify-center">
        {isPreparing && <Loader2Icon className="size-4 animate-spin text-foreground-light" />}
      </span>
    </div>
  )
}
