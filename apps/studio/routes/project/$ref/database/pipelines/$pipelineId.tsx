import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { FeatureFlagContext } from 'common'
import { useContext, useEffect } from 'react'
import { z } from 'zod'

import { ReplicationPipelineLayout } from '@/components/interfaces/Database/Replication/ReplicationPipelineLayout'
import { ReplicationPipelineStatus } from '@/components/interfaces/Database/Replication/ReplicationPipelineStatus/ReplicationPipelineStatus'
import { useIsPipelinesEnabled } from '@/components/interfaces/Database/Replication/useIsPipelinesEnabled'
import { searchEnum, searchInt, searchString } from '@/lib/search-params'

const pipelineDetailSearchSchema = z.object({
  edit: searchInt(),
  destinationType: searchEnum(['BigQuery', 'DuckLake', 'Snowflake', 'ClickHouse']),
  search: searchString(),
})

export const Route = createFileRoute('/project/$ref/database/pipelines/$pipelineId')({
  validateSearch: pipelineDetailSearchSchema,
  component: DatabasePipelinesPage,
})

function DatabasePipelinesPage() {
  const navigate = useNavigate()
  const { ref: projectRef } = Route.useParams()
  const { hasLoaded } = useContext(FeatureFlagContext)
  const hasPipelinesDestinationAccess = useIsPipelinesEnabled()

  useEffect(() => {
    if (hasLoaded && !hasPipelinesDestinationAccess) {
      void navigate({
        to: '/project/$ref/database/pipelines',
        params: { ref: projectRef },
        replace: true,
      })
    }
  }, [navigate, hasLoaded, projectRef, hasPipelinesDestinationAccess])

  return (
    <>
      {hasPipelinesDestinationAccess && (
        <ReplicationPipelineLayout>
          <ReplicationPipelineStatus />
        </ReplicationPipelineLayout>
      )}
    </>
  )
}
