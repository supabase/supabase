import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { apiKeysKeys } from './keys'
import { del, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { GrantFor } from '@/lib/grants'
import type { UseCustomMutationOptions } from '@/types'

export type APIKeyDeleteGrant = GrantFor<'delete', '/v1/projects/{ref}/api-keys/{id}'>

export type APIKeyDeleteVariables = {
  projectRef?: string
  grant: APIKeyDeleteGrant
  id: string
}

export async function deleteAPIKey(payload: APIKeyDeleteVariables) {
  if (!payload.projectRef) throw new Error('projectRef is required')

  const { data, error } = await del('/v1/projects/{ref}/api-keys/{id}', {
    params: {
      path: { ref: payload.projectRef, id: payload.id },
      query: { reveal: 'false' },
    },
    grant: payload.grant,
  })

  if (error) handleError(error)
  return data
}

type APIKeyDeleteData = Awaited<ReturnType<typeof deleteAPIKey>>

export const useAPIKeyDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<APIKeyDeleteData, StudioError, APIKeyDeleteVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<APIKeyDeleteData, StudioError, APIKeyDeleteVariables>({
    mutationFn: (vars) => deleteAPIKey(vars),
    async onSuccess(data, variables, context) {
      const { projectRef } = variables

      await queryClient.invalidateQueries({ queryKey: apiKeysKeys.list(projectRef) })

      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to delete API key: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
    // After `...options` so a caller can't drop it
    meta: { telemetry: 'api_key_delete' },
  })
}
