import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { apiKeysKeys } from './keys'
import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { GrantFor } from '@/lib/grants'
import type { UseCustomMutationOptions } from '@/types'

export type APIKeyCreateGrant = GrantFor<'post', '/v1/projects/{ref}/api-keys'>

export type APIKeyCreateVariables = {
  projectRef?: string
  grant: APIKeyCreateGrant
  name: string
  description?: string
} & ({ type: 'publishable' } | { type: 'secret' })

export async function createAPIKey(payload: APIKeyCreateVariables) {
  if (!payload.projectRef) throw new Error('projectRef is required')

  const { data, error } = await post('/v1/projects/{ref}/api-keys', {
    params: {
      path: { ref: payload.projectRef },
      query: {
        reveal: 'false',
      },
    },
    body: {
      ...(payload.type === 'secret'
        ? {
            // secret_jwt_template: payload?.secret_jwt_template || null,
            secret_jwt_template: {
              role: 'service_role',
            },
          }
        : {}),

      type: payload.type,
      name: payload.name,
      description: payload.description || null,
    },
    grant: payload.grant,
  })

  if (error) handleError(error)
  return data
}

type APIKeyCreateData = Awaited<ReturnType<typeof createAPIKey>>

export const useAPIKeyCreateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<APIKeyCreateData, StudioError, APIKeyCreateVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<APIKeyCreateData, StudioError, APIKeyCreateVariables>({
    mutationFn: (vars) => createAPIKey(vars),
    async onSuccess(data, variables, context) {
      const { projectRef } = variables

      await queryClient.invalidateQueries({ queryKey: apiKeysKeys.list(projectRef) })

      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to create API key: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
    // After `...options` so a caller can't drop it
    meta: { telemetry: 'api_key_create' },
  })
}
