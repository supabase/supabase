import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'
import { useProjectTypeResolver } from '@/hooks/misc/useProjectType'

/**
 * How many Spark projects an organization has, for what the next one costs.
 *
 * PROTOTYPE: counts the pages of projects already loaded, since Spark is a local tag the API
 * can't filter by. The real count belongs on the server with the free-project limit.
 */
export const useOrgSparkProjectCount = (slug?: string) => {
  const { data } = useOrgProjectsInfiniteQuery({ slug })
  const { getProjectType } = useProjectTypeResolver()
  const projects = data?.pages.flatMap((page) => page.projects) ?? []
  return projects.filter((project) => getProjectType(project).id === 'spark').length
}
