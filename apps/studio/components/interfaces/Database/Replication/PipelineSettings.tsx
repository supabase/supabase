import { useParams } from 'common'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { DestinationForm } from './DestinationPanel/DestinationForm'
import { useUrlReplicationClusterId } from './PipelineClusterScope'
import { PipelineStatusName } from './Replication.constants'
import { useDestinationInformation } from './useDestinationInformation'
import { AlertError } from '@/components/ui/AlertError'
import { useReplicationPipelineByIdQuery } from '@/data/replication/pipeline-by-id-query'

export const PipelineSettings = () => {
  const { ref: projectRef, pipelineId } = useParams()
  const clusterId = useUrlReplicationClusterId()
  const { data: pipeline, error } = useReplicationPipelineByIdQuery({
    projectRef,
    clusterId,
    pipelineId,
  })
  const { type, statusName, destinationFetcher, replicationNotEnabled } = useDestinationInformation(
    {
      id: pipeline?.destination_id,
      clusterId,
    }
  )

  return (
    <PageContainer size="default" className="pb-12">
      {error && <AlertError error={error} subject="Failed to load pipeline settings" />}
      {!error && !destinationFetcher.isError && type === undefined && <GenericSkeletonLoader />}
      {replicationNotEnabled && (
        <AlertError
          error={{ message: 'The pipeline source could not be found.' }}
          subject="Pipeline settings unavailable"
        />
      )}
      {pipeline && type && type !== 'Unknown' && !replicationNotEnabled && (
        <DestinationForm
          key={JSON.stringify([projectRef, clusterId, pipeline.id])}
          selectedType={type}
          clusterId={clusterId}
          visible
          existingDestination={{
            sourceId: pipeline.source_id,
            destinationId: pipeline.destination_id,
            pipelineId: pipeline.id,
            statusName,
            enabled:
              statusName === PipelineStatusName.STARTED || statusName === PipelineStatusName.FAILED,
          }}
          layout="settings"
          onClose={() => {}}
        />
      )}
    </PageContainer>
  )
}
