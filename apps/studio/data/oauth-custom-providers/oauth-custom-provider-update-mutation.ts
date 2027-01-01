import type { UpdateCustomProviderParams } from '@supabase/auth-js'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { difference, union } from 'lodash'
import { toast } from 'sonner'

import { oAuthCustomProvidersKeys } from './keys'
import { handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import { createProjectSupabaseClient } from '@/lib/project-supabase-client'
import type { UseCustomMutationOptions } from '@/types'

export type OAuthCustomProviderUpdateVariables = UpdateCustomProviderParams & {
  identifier: string | undefined
  projectRef: string | undefined
  clientEndpoint: string | undefined
  /** Applied to the claims saved in Auth at that point, so that changes made elsewhere are kept */
  customClaimsChange?: { added: string[]; removed: string[] }
}

export async function updateOAuthCustomProvider({
  identifier,
  projectRef,
  clientEndpoint,
  customClaimsChange,
  ...params
}: OAuthCustomProviderUpdateVariables) {
  if (!projectRef) throw new Error('Project reference is required')
  if (!clientEndpoint) throw new Error('Client endpoint is required')
  if (!identifier) throw new Error('Provider identifier is required')

  const supabaseClient = await createProjectSupabaseClient(projectRef, clientEndpoint)
  const { customProviders } = supabaseClient.auth.admin
  const { added = [], removed = [] } = customClaimsChange ?? {}

  if (added.length > 0 || removed.length > 0) {
    const { data, error } = await customProviders.getProvider(identifier)
    if (error) handleError(error)

    const savedClaims = data!.custom_claims_allowlist ?? []
    params.custom_claims_allowlist = union(difference(savedClaims, removed), added)
  }

  const { data, error } = await customProviders.updateProvider(identifier, params)

  if (error) handleError(error)
  return data!
}

type OAuthCustomProviderUpdateData = Awaited<ReturnType<typeof updateOAuthCustomProvider>>

export const useOAuthCustomProviderUpdateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<
    OAuthCustomProviderUpdateData,
    StudioError,
    OAuthCustomProviderUpdateVariables
  >,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<
    OAuthCustomProviderUpdateData,
    StudioError,
    OAuthCustomProviderUpdateVariables
  >({
    mutationFn: (vars) => updateOAuthCustomProvider(vars),
    onSuccess: async (data, variables, context) => {
      const { projectRef, clientEndpoint } = variables
      await queryClient.invalidateQueries({
        queryKey: oAuthCustomProvidersKeys.list(projectRef, clientEndpoint),
      })
      await onSuccess?.(data, variables, context)
    },
    onError: async (data, variables, context) => {
      if (onError === undefined) {
        toast.error(`Failed to update custom OAuth provider: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
