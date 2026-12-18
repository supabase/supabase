import { createFileRoute } from '@tanstack/react-router'

import { PipelineSettings } from '@/components/interfaces/Database/Replication/PipelineSettings'

export const Route = createFileRoute('/project/$ref/database/pipelines/$pipelineId/settings')({
  component: PipelineSettings,
})
