import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { integrationKeys } from './keys'
import { del, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

type DeleteVariables = {
  id: string
  organization_integration_id: string
  orgSlug: string | undefined
  /** Ids of managed Vercel env vars to delete. Always send the user's explicit selection. */
  envVarIds?: string[]
}

export async function deleteConnection(
  { organization_integration_id, id, envVarIds }: DeleteVariables,
  signal?: AbortSignal
) {
  if (!organization_integration_id) throw new Error('organization_integration_id is required')

  const { data, error } = await del('/platform/integrations/vercel/connections/{connection_id}', {
    params: { path: { connection_id: id } },
    body: envVarIds === undefined ? undefined : { env_var_ids: envVarIds },
    signal,
  })

  if (error) handleError(error)
  return data
}

type DeleteContentData = Awaited<ReturnType<typeof deleteConnection>>

export const useIntegrationsVercelInstalledConnectionDeleteMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<DeleteContentData, StudioError, DeleteVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()
  return useMutation<DeleteContentData, StudioError, DeleteVariables>({
    mutationFn: (args) => deleteConnection(args),
    async onSuccess(data, variables, context) {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: integrationKeys.integrationsList() }),
        queryClient.invalidateQueries({
          queryKey: integrationKeys.integrationsListWithOrg(variables.orgSlug),
        }),
        queryClient.invalidateQueries({
          queryKey: integrationKeys.vercelProjectList(variables.organization_integration_id),
        }),
        queryClient.invalidateQueries({
          queryKey: integrationKeys.vercelConnectionsList(variables.organization_integration_id),
        }),
      ])
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to delete Vercel connection: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
