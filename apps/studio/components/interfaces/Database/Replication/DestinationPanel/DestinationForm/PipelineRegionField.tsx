import { useQuery } from '@tanstack/react-query'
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

const DESTINATION_REGION_HINT: Record<DestinationType, string> = {
  BigQuery: 'Choose a nearby BigQuery dataset where possible.',
  DuckLake: 'Keep catalog and object storage close to this region where possible.',
  Snowflake: 'Choose a nearby Snowflake account region where possible.',
  ClickHouse: 'Choose a nearby ClickHouse cluster where possible.',
}

export const getPipelineRegionDescription = (destinationType?: DestinationType) =>
  destinationType
    ? DESTINATION_REGION_HINT[destinationType]
    : 'Choose a nearby destination region where possible.'

export const PipelineRegionField = ({
  destinationType,
  clusterId,
  databaseRegion,
}: {
  destinationType?: DestinationType
  clusterId?: string
  databaseRegion?: string
}) => {
  const cluster = usePipelineRegion(clusterId)
  const isDifferentRegion =
    databaseRegion && cluster?.region_code && databaseRegion !== cluster.region_code
  const description = getPipelineRegionDescription(destinationType)

  return (
    <FormItemLayout
      isReactForm={false}
      layout="horizontal"
      label="Pipeline region"
      description={
        isDifferentRegion
          ? `Pipelines are not yet available in your database region (${databaseRegion}). ${description}`
          : description
      }
    >
      <PipelineRegionDisplay cluster={cluster} />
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
}: {
  cluster: ReturnType<typeof usePipelineRegion>
  className?: string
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
    </div>
  )
}
