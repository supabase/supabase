import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { replicaKeys } from './keys'
import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type ReadReplicaPromoteVariables = {
  projectRef: string
  identifier: string
}

export async function promoteReadReplica({ projectRef, identifier }: ReadReplicaPromoteVariables) {
  const { data, error } = await post('/platform/projects/{ref}/read-replicas/promote', {
    params: {
      path: { ref: projectRef },
    },
    body: {
      database_identifier: identifier,
    },
  })
  if (error) handleError(error)
  return data
}

type ReadReplicaPromoteData = Awaited<ReturnType<typeof promoteReadReplica>>

export const useReadReplicaPromoteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<ReadReplicaPromoteData, StudioError, ReadReplicaPromoteVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()
  return useMutation<ReadReplicaPromoteData, StudioError, ReadReplicaPromoteVariables>({
    mutationFn: (vars) => promoteReadReplica(vars),
    async onSuccess(data, variables, context) {
      const { projectRef } = variables

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: replicaKeys.list(projectRef) }),
        queryClient.invalidateQueries({ queryKey: replicaKeys.loadBalancers(projectRef) }),
      ])

      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to promote read replica: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
