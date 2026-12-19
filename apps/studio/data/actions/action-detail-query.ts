import { useQuery } from '@tanstack/react-query'
import { components } from 'api-types'

import { actionKeys } from './keys'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

type ActionRunVariables = {
  projectRef?: string
  runId?: string
}

export type ActionRun = components['schemas']['ActionRunResponse_Output'] & {
  status?: 'SUCCESS' | 'FAILED' | 'RUNNING'
}

export const getActionRunStatus = (
  runSteps: ActionRun['run_steps']
): NonNullable<ActionRun['status']> => {
  if (runSteps.length === 0) return 'RUNNING'
  if (runSteps.every((x) => ['EXITED', 'PAUSED'].includes(x.status))) return 'SUCCESS'
  if (runSteps.some((x) => x.status === 'DEAD')) return 'FAILED'
  return 'RUNNING'
}

export async function getActionRun(
  { projectRef, runId }: ActionRunVariables,
  signal?: AbortSignal
) {
  if (!projectRef) throw new Error('projectRef is required')
  if (!runId) throw new Error('runId is required')

  const { data, error } = await get('/v1/projects/{ref}/actions/{run_id}', {
    params: { path: { ref: projectRef, run_id: runId } },
    signal,
    grant: unguarded.migrating,
  })

  if (error) handleError(error)

  return {
    ...data,
    status: getActionRunStatus(data.run_steps),
  } as ActionRun
}

export type ActionRunData = Awaited<ReturnType<typeof getActionRun>>
export type ActionRunError = StudioError

export const useActionRunQuery = <TData = ActionRunData>(
  { projectRef, runId }: ActionRunVariables,
  { enabled = true, ...options }: UseCustomQueryOptions<ActionRunData, ActionRunError, TData> = {}
) =>
  useQuery<ActionRunData, ActionRunError, TData>({
    queryKey: actionKeys.detail(projectRef, runId),
    queryFn: ({ signal }) => getActionRun({ projectRef, runId }, signal),
    enabled: enabled && typeof projectRef !== 'undefined' && typeof runId !== 'undefined',
    staleTime: 0,
    ...options,
  })
