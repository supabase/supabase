import { useQuery } from '@tanstack/react-query'

import { integrationKeys } from './keys'
import { get } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export async function getGitHubAuthorization(signal?: AbortSignal) {
  const { data, error } = await get('/platform/integrations/github/authorization', {
    signal,
  })
  return error ? null : data
}

export type GitHubAuthorizationData = Awaited<ReturnType<typeof getGitHubAuthorization>>
export type ProjectGitHubRepositoryConnectionsData = Awaited<
  ReturnType<typeof getGitHubAuthorization>
>
export type GitHubAuthorizationError = StudioError

export const useGitHubAuthorizationQuery = <TData = GitHubAuthorizationData>({
  enabled = true,
  ...options
}: UseCustomQueryOptions<GitHubAuthorizationData, GitHubAuthorizationError, TData> = {}) => {
  return useQuery<GitHubAuthorizationData, GitHubAuthorizationError, TData>({
    queryKey: integrationKeys.githubAuthorization(),
    queryFn: ({ signal }) => getGitHubAuthorization(signal),
    enabled,
    staleTime: 0,
    // A failed authorization check (e.g. 404 when GitHub isn't connected) is a final answer, not transient.
    retry: false,
    ...options,
  })
}
