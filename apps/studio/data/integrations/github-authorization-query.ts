import { useQuery } from '@tanstack/react-query'

import { integrationKeys } from './keys'
import { get, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export async function getGitHubAuthorization(signal?: AbortSignal) {
  const { data, error } = await get('/platform/integrations/github/authorization', {
    signal,
  })

  if (error) {
    // No GitHub authorization answers 404, which is "not connected" rather than a query error
    if ((error as { code?: number }).code === 404) return null
    handleError(error)
  }

  return data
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
    // An unconnected account resolves to `null` (the 404 is swallowed above), and several components
    // mount this hook at once. Without this, each mount refetches that stale `null`. Window focus
    // still refreshes it once the user returns from connecting GitHub. A failed background refetch
    // keeps the cached `null`, so retry on mount while the query is in an error state.
    refetchOnMount: (query) => query.state.data !== null || query.state.status === 'error',
    ...options,
  })
}
