import { useMutation, useQueryClient } from '@tanstack/react-query'

import { integrationKeys } from './keys'
import { del, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

type DeleteVercelConnectionEnvVarsVariables = {
  connectionId: string
  envVarIds: string[]
}

async function deleteVercelConnectionEnvVars({
  connectionId,
  envVarIds,
}: DeleteVercelConnectionEnvVarsVariables) {
  const { data, error } = await del(
    '/platform/integrations/vercel/connections/{connection_id}/env-vars',
    {
      params: { path: { connection_id: connectionId } },
      body: { env_var_ids: envVarIds },
    }
  )

  if (error) handleError(error)
  return data
}

type DeleteVercelConnectionEnvVarsData = Awaited<ReturnType<typeof deleteVercelConnectionEnvVars>>

// No default error toast: the only caller handles failures itself (it chains a refetch and a
// verification step), so a hook-level toast would double up.
export const useVercelConnectionEnvVarsDeleteMutation = ({
  onSuccess,
  ...options
}: Omit<
  UseCustomMutationOptions<
    DeleteVercelConnectionEnvVarsData,
    StudioError,
    DeleteVercelConnectionEnvVarsVariables
  >,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()
  return useMutation<
    DeleteVercelConnectionEnvVarsData,
    StudioError,
    DeleteVercelConnectionEnvVarsVariables
  >({
    mutationFn: deleteVercelConnectionEnvVars,
    async onSuccess(data, variables, context) {
      await queryClient.invalidateQueries({
        queryKey: integrationKeys.vercelConnectionEnvVars(variables.connectionId),
      })
      await onSuccess?.(data, variables, context)
    },
    ...options,
  })
}
