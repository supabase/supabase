import { useMutation } from '@tanstack/react-query'
import type { components } from 'api-types'
import { toast } from 'sonner'

import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type UnsavedLogDrainTestVariables = components['schemas']['TestBackendParamsOpenapi'] & {
  projectRef: string
}

export async function testUnsavedLogDrain({
  projectRef,
  type,
  config,
}: UnsavedLogDrainTestVariables) {
  const { data, error } = await post('/platform/projects/{ref}/analytics/log-drains/test', {
    params: { path: { ref: projectRef } },
    body: { type, config },
  })

  if (error) handleError(error)
  return data
}

type UnsavedLogDrainTestData = Awaited<ReturnType<typeof testUnsavedLogDrain>>

export const useTestUnsavedLogDrainMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<UnsavedLogDrainTestData, StudioError, UnsavedLogDrainTestVariables>,
  'mutationFn'
> = {}) => {
  return useMutation<UnsavedLogDrainTestData, StudioError, UnsavedLogDrainTestVariables>({
    mutationFn: (vars) => testUnsavedLogDrain(vars),
    async onSuccess(data, variables, context) {
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to test log drain: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
  })
}
