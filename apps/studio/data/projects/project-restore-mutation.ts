import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { PostgresEngine, ReleaseChannel } from './new-project.constants'
import { handleError, post } from '@/data/fetchers'
import { useInvalidateFreeProjectLimitChecks } from '@/data/organizations/free-project-limit-check-query'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomMutationOptions } from '@/types'

export type ProjectRestoreVariables = {
  ref: string
  postgresEngine?: Exclude<PostgresEngine, '13' | '14'>
  releaseChannel?: ReleaseChannel
}

export async function restoreProject({
  ref,
  postgresEngine,
  releaseChannel,
}: ProjectRestoreVariables) {
  const { data, error } = await post('/platform/projects/{ref}/restore', {
    params: { path: { ref } },
    body: {
      postgres_engine: postgresEngine,
      release_channel: releaseChannel,
    },
  })
  if (error) handleError(error)
  return data
}

type ProjectRestoreData = Awaited<ReturnType<typeof restoreProject>>

export const useProjectRestoreMutation = ({
  onSuccess,
  onError,
  ...options
}: Omit<
  UseCustomMutationOptions<ProjectRestoreData, StudioError, ProjectRestoreVariables>,
  'mutationFn'
> = {}) => {
  const { invalidateFreeProjectLimitChecks } = useInvalidateFreeProjectLimitChecks()

  return useMutation<ProjectRestoreData, StudioError, ProjectRestoreVariables>({
    mutationFn: (vars) => restoreProject(vars),
    async onSuccess(data, variables, context) {
      await invalidateFreeProjectLimitChecks()
      await onSuccess?.(data, variables, context)
    },
    async onError(data, variables, context) {
      if (onError === undefined) {
        toast.error(`Failed to restore project: ${data.message}`)
      } else {
        onError(data, variables, context)
      }
    },
    ...options,
    // After `...options` so a caller can't drop it
    meta: { telemetry: 'project_resume' },
  })
}
