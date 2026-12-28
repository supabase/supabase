import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { jitDbAccessKeys } from './keys'
import { handleError, put, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

type JitDbAccessUpdateVariables = {
  projectRef: string
  requestedConfig: { state: 'enabled' | 'disabled' }
}

async function updateJitDbAccess({ projectRef, requestedConfig }: JitDbAccessUpdateVariables) {
  if (!projectRef) throw new Error('projectRef is required')

  const { data, error } = await put(`/v1/projects/{ref}/jit-access`, {
    params: { path: { ref: projectRef } },
    body: requestedConfig,
    grant: unguarded.migrating,
  })

  if (error) handleError(error)
  return data
}

type JitDbAccessUpdateData = Awaited<ReturnType<typeof updateJitDbAccess>>

export const useJitDbAccessUpdateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<JitDbAccessUpdateData, StudioError, JitDbAccessUpdateVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<JitDbAccessUpdateData, StudioError, JitDbAccessUpdateVariables>({
    mutationFn: (vars) => updateJitDbAccess(vars),

    async onSuccess(data, variables, context) {
      const { projectRef } = variables
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: jitDbAccessKeys.list(projectRef) }),
        queryClient.invalidateQueries({ queryKey: jitDbAccessKeys.status(projectRef) }),
      ])
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to update database token access: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
