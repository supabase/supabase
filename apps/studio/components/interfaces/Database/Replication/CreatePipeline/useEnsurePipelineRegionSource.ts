import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'

import { classifyError } from '@/data/error-classification'
import { useCreateTenantSourceMutation } from '@/data/replication/create-tenant-source-mutation'
import { replicationSourcesQueryOptions } from '@/data/replication/sources-query'
import type { StudioError } from '@/lib/errors/studio-errors'

/** Ensures a project's source exists before creating a pipeline in another region. */
export const useEnsurePipelineRegionSource = (projectRef: string | undefined) => {
  const queryClient = useQueryClient()
  const { mutateAsync: createTenantSource } = useCreateTenantSourceMutation({ onError: () => {} })
  const { mutateAsync, isPending, error, reset } = useMutation<
    void,
    StudioError,
    string | undefined
  >({
    mutationFn: async (targetClusterId) => {
      try {
        if (!projectRef) throw new Error('projectRef is required')
        const sourceOptions = {
          ...replicationSourcesQueryOptions({ projectRef, clusterId: targetClusterId }),
          staleTime: 0,
        }
        const { sources } = await queryClient.fetchQuery(sourceOptions)
        if (sources.some((source) => source.name === projectRef)) return

        await createTenantSource({ projectRef, clusterId: targetClusterId })
        const { sources: refreshedSources } = await queryClient.fetchQuery(sourceOptions)
        if (!refreshedSources.some((source) => source.name === projectRef)) {
          throw new Error('The project source is not available in this pipeline region yet.')
        }
      } catch (error) {
        throw classifyError(error)
      }
    },
  })

  const ensureRegionSource = useCallback(
    async (targetClusterId: string | undefined) => {
      try {
        await mutateAsync(targetClusterId)
        return true
      } catch {
        return false
      }
    },
    [mutateAsync]
  )

  return { ensureRegionSource, isCreatingSource: isPending, error, reset }
}
