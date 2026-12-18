import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { IntegrationConnectionsCreateVariables } from './integrations.types'
import { integrationKeys } from './keys'
import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import { useIntegrationInstallationSnapshot } from '@/state/integration-installation'
import type { UseCustomMutationOptions } from '@/types'

export async function createIntegrationVercelConnections({
  organizationIntegrationId,
  connection,
}: IntegrationConnectionsCreateVariables) {
  const { data, error } = await post('/platform/integrations/vercel/connections', {
    body: {
      organization_integration_id: organizationIntegrationId,
      connection: {
        foreign_project_id: connection.foreign_project_id,
        supabase_project_ref: connection.supabase_project_ref,
        metadata: connection.metadata,
        env_sync_targets: connection.env_sync_targets,
        public_env_var_prefix: connection.public_env_var_prefix,
      },
    },
  })

  if (error) handleError(error)
  return data
}

export type IntegrationVercelConnectionsCreateData = Awaited<
  ReturnType<typeof createIntegrationVercelConnections>
>

export const useIntegrationVercelConnectionsCreateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<
    IntegrationVercelConnectionsCreateData,
    StudioError,
    IntegrationConnectionsCreateVariables
  >,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()
  const snapshot = useIntegrationInstallationSnapshot()
  return useMutation<
    IntegrationVercelConnectionsCreateData,
    StudioError,
    IntegrationConnectionsCreateVariables
  >({
    mutationFn: (vars) => createIntegrationVercelConnections(vars),
    async onSuccess(data, variables, context) {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: integrationKeys.integrationsList() }),
        queryClient.invalidateQueries({
          queryKey: integrationKeys.integrationsListWithOrg(variables.orgSlug),
        }),
        queryClient.invalidateQueries({
          queryKey: integrationKeys.vercelProjectList(variables.organizationIntegrationId),
        }),
        queryClient.invalidateQueries({
          queryKey: integrationKeys.vercelConnectionsList(variables.organizationIntegrationId),
        }),
      ])
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      snapshot.setLoading(false)
      await onError?.(data, variables, context)
    },
    ...options,
  })
}
