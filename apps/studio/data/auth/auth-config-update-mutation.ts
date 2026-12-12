import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { configKeys } from '../config/keys'
import { authKeys } from './keys'
import type { components } from '@/data/api'
import { handleError, patch } from '@/data/fetchers'
import { lintKeys } from '@/data/lint/keys'
import { subscriptionKeys } from '@/data/subscriptions/keys'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type AuthConfigUpdateVariables = {
  projectRef: string
  config: Partial<components['schemas']['UpdateGoTrueConfigBody']>
  skipInvalidation?: boolean
}

function isHookField(key: string): boolean {
  return key.startsWith('HOOK_') && (
    key.endsWith('_ENABLED') ||
    key.endsWith('_URI') ||
    key.endsWith('_SECRETS')
  )
}

// Helper function to filter out hook-related fields from the config
function filterHookFields(config: any): any {
  const filteredConfig = { ...config }
  
  Object.keys(filteredConfig).forEach(key => {
    if (isHookField(key)) {
      delete filteredConfig[key]
    }
  })
  
  return filteredConfig
}

export async function updateAuthConfig({ projectRef, config }: AuthConfigUpdateVariables) {
  // Filter out hook-related fields since they should be updated via the hooks endpoint
  const filteredConfig = filterHookFields(config)
  
  const { data, error } = await patch('/platform/auth/{ref}/config', {
    params: {
      path: { ref: projectRef },
    },
    body: {
      ...filteredConfig,
    },
  })

  if (error) handleError(error)
  return data
}

type AuthConfigUpdateData = Awaited<ReturnType<typeof updateAuthConfig>>

export const useAuthConfigUpdateMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<AuthConfigUpdateData, StudioError, AuthConfigUpdateVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()

  return useMutation<AuthConfigUpdateData, StudioError, AuthConfigUpdateVariables>({
    mutationFn: (vars) => updateAuthConfig(vars),
    async onSuccess(data, variables, context) {
      const { projectRef, skipInvalidation = false } = variables

      if (!skipInvalidation) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: authKeys.authConfig(projectRef) }),
          queryClient.invalidateQueries({ queryKey: subscriptionKeys.addons(projectRef) }),
        ])
      }

      await onSuccess?.(data, variables, context)

      Promise.all([
        queryClient.invalidateQueries({ queryKey: lintKeys.lint(projectRef) }),
        queryClient.invalidateQueries({ queryKey: configKeys.projectConfig(projectRef) }),
      ])
        .then(() =>
          queryClient.refetchQueries({
            queryKey: lintKeys.lint(projectRef),
            type: 'active',
          })
        )
        .catch(() => undefined)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to update auth configuration: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
