import type { QueryClient, QueryKey } from '@tanstack/react-query'

import { projectKeys } from './keys'
import type { Project } from './project-detail-query'
import { isStudioError } from '@/lib/errors/studio-errors'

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
 * Catches a quarantine that starts after the project details were loaded. The ref comes from the
 * refused request, as the user may have moved to another project since.
 *
 * Writes to the cache instead of invalidating it: a refetch can return a new connection string,
 * which refetches the queries keyed on it, and those would be refused again.
 */
export function recordProjectQuarantine(
  queryClient: QueryClient,
  error: unknown,
  projectRef: string | undefined
) {
  if (!projectRef || !isStudioError(error)) return
  if (error._tag !== 'ProjectQuarantined' || error.code !== 409) return

  const project = queryClient.getQueryData<Project>(projectKeys.detail(projectRef))
  if (!project || project.is_quarantined) return
  queryClient.setQueryData<Project>(projectKeys.detail(projectRef), {
    ...project,
    is_quarantined: true,
  })
}
