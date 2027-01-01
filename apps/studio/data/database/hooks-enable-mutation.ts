import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { databaseKeys } from './keys'
import { invalidateSchemasQuery } from './schemas-query'
import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type HooksEnableVariables = {
  ref: string
}

export async function enableDatabaseWebhooks({ ref }: HooksEnableVariables) {
  const { data, error } = await post('/platform/database/{ref}/hook-enable', {
    params: { path: { ref } },
  })
  if (error) handleError(error)
  return data
}

type HooksEnableData = Awaited<ReturnType<typeof enableDatabaseWebhooks>>

export const useHooksEnableMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<HooksEnableData, StudioError, HooksEnableVariables>,
  'mutationFn'
> = {}) => {
  const queryClient = useQueryClient()
  return useMutation<HooksEnableData, StudioError, HooksEnableVariables>({
    mutationFn: (vars) => enableDatabaseWebhooks(vars),
    async onSuccess(data, variables, context) {
      const { ref } = variables
      await onSuccess?.(data, variables, context)
      await Promise.all([
        invalidateSchemasQuery(queryClient, ref),
        queryClient.invalidateQueries({ queryKey: databaseKeys.databaseFunctions(ref) }),
      ])
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to enable webhooks: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
