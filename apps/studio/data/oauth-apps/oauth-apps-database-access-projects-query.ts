import { queryOptions } from '@tanstack/react-query'

import { oauthAppsKeys } from './keys'
import {
  getOrganizationProjects,
  type OrgProject,
} from '@/data/projects/org-projects-infinite-query'
import { PROJECT_STATUS } from '@/lib/constants'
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
    // Paused projects are skipped: they can't be checked for readiness, and ineligible projects
    // are refused by the partner's setup step anyway
    projects.push(
      ...result.projects.filter((project) => project.status !== PROJECT_STATUS.INACTIVE)
    )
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
    retry: false,
  })
