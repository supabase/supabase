import { queryOptions } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { getOrganizationProjects } from '@/data/projects/org-projects-infinite-query'

export type UsageProjectNamesVariables = { slug?: string; refs: string[] }

/** Names of projects the usage page only knows by ref, such as the project closest to its quota. */
export const usageProjectNamesQueryOptions = ({ slug, refs }: UsageProjectNamesVariables) =>
  queryOptions({
    queryKey: usageInsightsKeys.projectNames(slug, refs),
    queryFn: async ({ signal }) => {
      const data = await getOrganizationProjects({ slug, refs }, signal)
      return Object.fromEntries(data.projects.map((project) => [project.ref, project.name]))
    },
    enabled: typeof slug !== 'undefined' && refs.length > 0,
    staleTime: 5 * 60 * 1000,
  })
