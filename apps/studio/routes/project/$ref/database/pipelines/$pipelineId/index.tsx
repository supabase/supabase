import { createFileRoute } from '@tanstack/react-router'

import { ReplicationPipelineStatus } from '@/components/interfaces/Database/Replication/ReplicationPipelineStatus/ReplicationPipelineStatus'

export const Route = createFileRoute('/project/$ref/database/pipelines/$pipelineId/')({
  component: ReplicationPipelineStatus,
})
