import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { components } from 'api-types'
import { toast } from 'sonner'

import { JWTAlgorithm } from './jwt-signing-keys-query'
import { jwtSigningKeysKeys } from './keys'
import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { GrantFor } from '@/lib/grants'
import type { UseCustomMutationOptions } from '@/types'

export type JWTSigningKeyCreateGrant = GrantFor<
  'post',
  '/v1/projects/{ref}/config/auth/signing-keys'
>

interface JWTSigningKeyCreateVariables {
  projectRef?: string
  grant: JWTSigningKeyCreateGrant
  algorithm: JWTAlgorithm
  status: 'in_use' | 'standby'
  private_jwk: any
}

export async function createJWTSigningKey(payload: JWTSigningKeyCreateVariables) {
  if (!payload.projectRef) throw new Error('projectRef is required')

  const { data, error } = await post('/v1/projects/{ref}/config/auth/signing-keys', {
    params: {
      path: { ref: payload.projectRef },
    },
    body: {
      // ES384 and ES512 are missing from the generated request type
      algorithm: payload.algorithm as components['schemas']['CreateSigningKeyBody']['algorithm'],
      status: payload.status,
      ...(payload.private_jwk ? { private_jwk: payload.private_jwk } : null),
    },
    grant: payload.grant,
  })

  if (error) handleError(error)
  return data
}

type JWTSigningKeyCreateData = Awaited<ReturnType<typeof createJWTSigningKey>>

export const useJWTSigningKeyCreateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<JWTSigningKeyCreateData, StudioError, JWTSigningKeyCreateVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<JWTSigningKeyCreateData, StudioError, JWTSigningKeyCreateVariables>({
    mutationFn: (vars) => createJWTSigningKey(vars),
    async onSuccess(data, variables, context) {
      const { projectRef } = variables

      await queryClient.invalidateQueries({ queryKey: jwtSigningKeysKeys.list(projectRef) })

      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to create new JWT signing key: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
