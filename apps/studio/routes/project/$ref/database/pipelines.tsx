import { createFileRoute, Outlet } from '@tanstack/react-router'
import { z } from 'zod'

import { PipelineClusterScope } from '@/components/interfaces/Database/Replication/PipelineClusterScope'
import { searchString } from '@/lib/search-params'

const pipelinesSearchSchema = z.object({
  cluster_id: searchString(),
})

export const Route = createFileRoute('/project/$ref/database/pipelines')({
  validateSearch: pipelinesSearchSchema,
  component: PipelinesShell,
  staticData: {
    databaseLayoutTitle: 'Pipelines',
  },
})

function PipelinesShell() {
  return (
    <PipelineClusterScope>
      <Outlet />
    </PipelineClusterScope>
  )
}
