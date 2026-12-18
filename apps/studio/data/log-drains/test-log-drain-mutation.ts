import { useMutation } from '@tanstack/react-query'
import type { components } from 'api-types'
import { toast } from 'sonner'

import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type LogDrainTestVariables = {
  projectRef: string
  token: string
  /** Edited config fields, tested over the saved config without saving them */
  config?: components['schemas']['TestLogDrainParamsOpenapi']['config']
}

export async function testLogDrain({ projectRef, token, config }: LogDrainTestVariables) {
  const { data, error } = await post('/platform/projects/{ref}/analytics/log-drains/{token}/test', {
    params: { path: { ref: projectRef, token } },
    body: config === undefined ? undefined : { config },
  })

  if (error) handleError(error)
  return data
}

type LogDrainTestData = Awaited<ReturnType<typeof testLogDrain>>

export const useTestLogDrainMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<LogDrainTestData, StudioError, LogDrainTestVariables>,
  'mutationFn'
> = {}) => {
  return useMutation<LogDrainTestData, StudioError, LogDrainTestVariables>({
    mutationFn: (vars) => testLogDrain(vars),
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
