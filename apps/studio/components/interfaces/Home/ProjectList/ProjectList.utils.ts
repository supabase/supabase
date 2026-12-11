import { PROJECT_TYPES, type ProjectTypeId } from '@/lib/project-types/project-types'

// Filters by project type. Keys stay strings, as the URL's filter is read as strings
export const PROJECT_TYPE_FILTER_OPTIONS: { key: string; label: string }[] = [
  { key: 'standard', label: PROJECT_TYPES.standard.label },
  { key: 'spark', label: PROJECT_TYPES.spark.label },
  { key: 'multigres', label: PROJECT_TYPES.multigres.label },
]

/**
 * PROTOTYPE: Serverless is a local tag, so the type filter runs on the pages already loaded. Once the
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
