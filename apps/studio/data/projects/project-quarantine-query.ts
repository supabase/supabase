import { queryOptions, type QueryClient, type QueryKey } from '@tanstack/react-query'

import { projectKeys } from './keys'
import { get, handleError } from '@/data/fetchers'
import { IS_PLATFORM } from '@/lib/constants'
import { isStudioError, type StudioError } from '@/lib/errors/studio-errors'

const RECHECK_INTERVAL_MS = 60 * 1000

export type ProjectQuarantineVariables = { projectRef?: string }
export type ProjectQuarantineError = StudioError

const isQuarantineError = (error: unknown) =>
  isStudioError(error) && error._tag === 'ProjectQuarantined' && error.code === 409

export function getProjectRefFromQueryKey([scope, ref]: QueryKey): string | undefined {
  return (scope === 'projects' || scope === 'project') && typeof ref === 'string' ? ref : undefined
}

export function getProjectRefFromVariables(variables: unknown): string | undefined {
  if (typeof variables !== 'object' || variables === null) return undefined
  if ('projectRef' in variables && typeof variables.projectRef === 'string') {
    return variables.projectRef
  }
  if ('ref' in variables && typeof variables.ref === 'string') return variables.ref
  return undefined
}

/**
 * The project details don't include the quarantine, so it's only known once the API refuses a
 * request. The ref comes from that request, as the user may have moved to another project since.
 */
export function recordProjectQuarantine(
  queryClient: QueryClient,
  error: unknown,
  projectRef: string | undefined
) {
  if (!projectRef || !isQuarantineError(error)) return
  queryClient.setQueryData(projectKeys.quarantine(projectRef), true)
}

/** Reads an endpoint that is refused during a quarantine. Any answer from it means it was lifted. */
async function getIsProjectQuarantined(
  { projectRef }: ProjectQuarantineVariables,
  signal?: AbortSignal
): Promise<boolean> {
  if (!projectRef) throw new Error('projectRef is required')

  const { error } = await get('/platform/database/{ref}/db-integrity/operations/{op}', {
    params: { path: { ref: projectRef, op: 'collation_check' } },
    signal,
  })

  if (error) {
    // No check has run yet, but the request got past the quarantine
    if ((error as { code?: number }).code === 404) return false
    try {
      handleError(error)
    } catch (classified) {
      if (isQuarantineError(classified)) return true
      throw classified
    }
  }
  return false
}

export type ProjectQuarantineData = Awaited<ReturnType<typeof getIsProjectQuarantined>>

/** Idle until `recordProjectQuarantine` marks the project, then rechecks until it's lifted. */
export const projectQuarantineQueryOptions = ({ projectRef }: ProjectQuarantineVariables) =>
  queryOptions<ProjectQuarantineData, ProjectQuarantineError>({
    queryKey: projectKeys.quarantine(projectRef),
    queryFn: ({ signal }) => getIsProjectQuarantined({ projectRef }, signal),
    enabled: (query) =>
      IS_PLATFORM && typeof projectRef !== 'undefined' && query.state.data === true,
    staleTime: RECHECK_INTERVAL_MS,
    refetchInterval: RECHECK_INTERVAL_MS,
    retry: false,
  })
