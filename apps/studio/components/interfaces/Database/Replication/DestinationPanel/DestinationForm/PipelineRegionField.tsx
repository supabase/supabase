import { useQuery } from '@tanstack/react-query'
import { Loader2Icon } from 'lucide-react'
import { AWS_REGIONS } from 'shared-data'
import { cn } from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import type { DestinationType } from '../DestinationPanel.types'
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
}: {
  destinationType?: DestinationType
  clusterId?: string
  databaseRegion?: string
  isPreparing?: boolean
  isEditing?: boolean
}) => {
  const cluster = usePipelineRegion(clusterId)

  let description = 'Selected automatically.'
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
    <FormItemLayout
      isReactForm={false}
      layout="horizontal"
      label="Pipeline region"
      description={description}
    >
      <PipelineRegionDisplay cluster={cluster} isPreparing={isPreparing} />
    </FormItemLayout>
  )
}

const usePipelineRegion = (selectedClusterId: string | undefined) => {
  const { data } = useQuery(replicationClustersQueryOptions())
  const clusterId = selectedClusterId ?? data?.default_cluster_id
  return data?.regions.find((item) => item.cluster_id === clusterId)
}

export const PipelineRegionReadonly = ({
  clusterId: selectedClusterId,
  className,
}: {
  clusterId?: string
  className?: string
}) => <PipelineRegionDisplay cluster={usePipelineRegion(selectedClusterId)} className={className} />

const PipelineRegionDisplay = ({
  cluster,
  className,
  isPreparing = false,
}: {
  cluster: ReturnType<typeof usePipelineRegion>
  className?: string
  isPreparing?: boolean
}) => {
  const regionCode = cluster ? cluster.region_code : PIPELINE_REGION.code

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        'flex h-9 min-w-0 items-center gap-x-2 rounded-md border bg-surface-200 px-3 text-sm',
        className
      )}
    >
      {regionCode && <RegionFlag className="w-5 shrink-0" region={regionCode} />}
      <span className="min-w-0 truncate text-foreground">
        {cluster?.region_name ?? PIPELINE_REGION.displayName}
      </span>
      {regionCode && (
        <span className="shrink-0 font-mono text-xs text-foreground-lighter">{regionCode}</span>
      )}
      <span aria-hidden="true" className="ml-auto flex size-4 shrink-0 items-center justify-center">
        {isPreparing && <Loader2Icon className="size-4 animate-spin text-foreground-light" />}
      </span>
    </div>
  )
}
