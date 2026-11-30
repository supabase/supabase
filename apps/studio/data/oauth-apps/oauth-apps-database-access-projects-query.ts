import { queryOptions } from '@tanstack/react-query'

import { oauthAppsKeys } from './keys'
import {
  getOrganizationProjects,
  type OrgProject,
  type OrgProjectsResponse,
} from '@/data/projects/org-projects-infinite-query'
import { IS_PLATFORM } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'

export type OAuthDatabaseAccessProjectsPage = {
  projects: Pick<OrgProject, 'ref' | 'name'>[]
  pagination: OrgProjectsResponse['pagination']
}

export type OAuthDatabaseAccessProjectsPageLoader = (
  variables: Parameters<typeof getOrganizationProjects>[0],
  signal?: AbortSignal
) => Promise<OAuthDatabaseAccessProjectsPage>

export type OAuthDatabaseAccessProjectsVariables = {
  slug?: string
  preview?: { authId: string; loadPage: OAuthDatabaseAccessProjectsPageLoader }
}

export type OAuthDatabaseAccessProjectsError = StudioError

async function getOAuthDatabaseAccessProjects(
  { slug, preview }: OAuthDatabaseAccessProjectsVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('Organization slug is required')

  const loadPage = preview?.loadPage ?? getOrganizationProjects
  const projects: Pick<OrgProject, 'ref' | 'name'>[] = []
  let page = 0

  while (true) {
    const result = await loadPage({ slug, page }, signal)
    projects.push(...result.projects)
    const pagination = result.pagination
    if (!pagination || pagination.offset + pagination.limit >= pagination.count) return projects
    page += 1
  }
}

export type OAuthDatabaseAccessProjectsData = Awaited<
  ReturnType<typeof getOAuthDatabaseAccessProjects>
>

export const oauthDatabaseAccessProjectsQueryOptions = (
  variables: OAuthDatabaseAccessProjectsVariables
) =>
  queryOptions({
    queryKey: oauthAppsKeys.databaseAccessProjects(variables.slug, variables.preview?.authId),
    queryFn: ({ signal }) => getOAuthDatabaseAccessProjects(variables, signal),
    enabled: (IS_PLATFORM || variables.preview != null) && typeof variables.slug !== 'undefined',
    retry: false,
  })
