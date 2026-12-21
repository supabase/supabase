import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { invalidateReplicationPipelineQueries } from './invalidate-pipeline-queries'
import { replicationKeys } from './keys'
import { pipelineIdSchema } from './pipeline-id'
import type { ReplicationPipelinesData } from './pipelines-query'
import { del, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type DeleteDestinationPipelineParams = {
  projectRef?: string
  destinationId: number
  pipelineId: string
  clusterId?: string
}

async function deleteDestinationPipeline(
  { projectRef, destinationId, pipelineId, clusterId }: DeleteDestinationPipelineParams,
  signal?: AbortSignal
) {
  if (!projectRef) throw new Error('projectRef is required')

  const { data, error } = await del(
    '/platform/replication/{ref}/destinations-pipelines/{destination_id}/{pipeline_id}',
    {
      params: {
        path: { ref: projectRef, destination_id: destinationId, pipeline_id: pipelineId },
        query: { cluster_id: clusterId },
      },
      signal,
    }
  )
  if (error) {
    handleError(error)
  }

  return { ...data, pipeline_id: pipelineIdSchema.parse(data.pipeline_id) }
}

type DeleteDestinationPipelineData = Awaited<ReturnType<typeof deleteDestinationPipeline>>

/**
 * Drops a deleted pipeline from the list at once, rather than after the refetch, when reads of its
 * status would already fail, then refreshes what depends on it.
 */
export async function forgetDeletedPipeline(
  queryClient: QueryClient,
  projectRef: string | undefined,
  clusterId: string | undefined,
  pipelineId: string
) {
  queryClient.setQueryData<ReplicationPipelinesData>(
    replicationKeys.pipelines(projectRef, clusterId),
    (pipelines) =>
      pipelines && {
        ...pipelines,
        pipelines: pipelines.pipelines.filter(({ id }) => id !== pipelineId),
      }
  )
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: replicationKeys.destinations(projectRef, clusterId),
    }),
    invalidateReplicationPipelineQueries(queryClient, projectRef, clusterId),
  ])
}

export const useDeleteDestinationPipelineMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<
    DeleteDestinationPipelineData,
    StudioError,
    DeleteDestinationPipelineParams
  >,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<DeleteDestinationPipelineData, StudioError, DeleteDestinationPipelineParams>({
    mutationFn: (vars) => deleteDestinationPipeline(vars),
    async onSuccess(data, variables, context) {
      await forgetDeletedPipeline(
        queryClient,
        variables.projectRef,
        variables.clusterId,
        variables.pipelineId
      )
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to delete destination and pipeline: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
