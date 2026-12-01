import { queryOptions } from '@tanstack/react-query'

import { oauthAppsKeys } from './keys'
import {
  getOrganizationProjects,
  type OrgProject,
} from '@/data/projects/org-projects-infinite-query'
import { IS_PLATFORM } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'

export type OAuthDatabaseAccessProjectsVariables = { slug?: string }

export type OAuthDatabaseAccessProjectsError = StudioError

async function getOAuthDatabaseAccessProjects(
  { slug }: OAuthDatabaseAccessProjectsVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('Organization slug is required')

  const projects: Pick<OrgProject, 'ref' | 'name'>[] = []
  let page = 0

  while (true) {
    const result = await getOrganizationProjects({ slug, page }, signal)
    projects.push(...result.projects)
    const pagination = result.pagination
    if (!pagination || pagination.offset + pagination.limit >= pagination.count) return projects
    page += 1
  }
}

export type OAuthDatabaseAccessProjectsData = Awaited<
  ReturnType<typeof getOAuthDatabaseAccessProjects>
>

export const oauthDatabaseAccessProjectsQueryOptions = ({
  slug,
}: OAuthDatabaseAccessProjectsVariables) =>
  queryOptions({
    queryKey: oauthAppsKeys.databaseAccessProjects(slug),
    queryFn: ({ signal }) => getOAuthDatabaseAccessProjects({ slug }, signal),
    enabled: IS_PLATFORM && typeof slug !== 'undefined',
    retry: false,
  })
