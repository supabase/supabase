import type { ProjectTypeId } from '@/lib/project-types/project-types'

// Keys stay strings, as the URL's type filter is read as plain strings
export const PROJECT_TYPE_FILTER_OPTIONS: { key: string; label: string }[] = [
  { key: 'standard', label: 'Dedicated' },
  { key: 'multigres', label: 'High Availability' },
  { key: 'spark', label: 'Spark' },
]

/**
 * PROTOTYPE: Spark is a local tag, so the type filter runs on the pages already loaded. Once the
 * API reports project types this belongs with the status filter in the request.
 */
export function filterProjectsByType<T>(
  projects: T[],
  types: readonly string[],
  getTypeId: (project: T) => ProjectTypeId
): T[] {
  if (types.length === 0) return projects
  return projects.filter((project) => types.includes(getTypeId(project)))
}
