import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import type { EnvironmentTargets, VercelEnvSyncKey } from './integrations.types'
import { integrationKeys } from './keys'
import { handleError, patch } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

type UpdateConnectionPayload = {
  id: string
  organizationIntegrationId: string
  envSyncTargets: EnvironmentTargets[]
  /** `undefined` keeps the stored value, `null` syncs every key, `[]` syncs none. */
  envSyncKeys?: VercelEnvSyncKey[] | null
  publicEnvVarPrefix?: string
  orgSlug?: string
}

export async function updateVercelConnection({
  id,
  envSyncTargets,
  envSyncKeys,
  publicEnvVarPrefix,
}: UpdateConnectionPayload) {
  const { data, error } = await patch('/platform/integrations/vercel/connections/{connection_id}', {
    params: {
      path: { connection_id: id },
    },
    body: {
      // the array part of this type correctly
      env_sync_targets: envSyncTargets,
      env_sync_keys: envSyncKeys,
      public_env_var_prefix: publicEnvVarPrefix,
    },
  })

  if (error) handleError(error)
  return data
}

type UpdateVercelConnectionData = Awaited<ReturnType<typeof updateVercelConnection>>

export const useVercelConnectionUpdateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<UpdateVercelConnectionData, StudioError, UpdateConnectionPayload>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()
  return useMutation<UpdateVercelConnectionData, StudioError, UpdateConnectionPayload>({
    mutationFn: (vars) => updateVercelConnection(vars),
    async onSuccess(data, variables, context) {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: integrationKeys.vercelConnectionsList(variables.organizationIntegrationId),
        }),
        queryClient.invalidateQueries({
          queryKey: integrationKeys.integrationsListWithOrg(variables.orgSlug),
        }),
      ])
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to update Vercel connection: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
