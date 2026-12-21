import { createFileRoute, Outlet } from '@tanstack/react-router'

import { PipelineClusterScope } from '@/components/interfaces/Database/Replication/PipelineClusterScope'
import { usePipelineMoveSync } from '@/components/interfaces/Database/Replication/usePipelineMoveSync'

export const Route = createFileRoute('/project/$ref/database/pipelines')({
  component: PipelinesShell,
  staticData: {
    databaseLayoutTitle: 'Pipelines',
  },
})

function PipelinesShell() {
  usePipelineMoveSync()

  return (
    <PipelineClusterScope>
      <Outlet />
    </PipelineClusterScope>
  )
}
