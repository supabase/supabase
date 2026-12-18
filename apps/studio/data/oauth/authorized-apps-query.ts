import { useQuery } from '@tanstack/react-query'

import { oauthAppKeys } from './keys'
import type { components } from '@/data/api'
import { get, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type AuthorizedAppsVariables = {
  slug?: string
}

type OAuthAppResponse = components['schemas']['OAuthAppResponse_Output']

export type AuthorizedApp = {
  readonly id: string
  readonly app_id: string
  readonly name: string
  readonly website: string
  readonly icon?: string
  readonly created_by?: string
  readonly authorized_at: string
  readonly approved_scopes: NonNullable<OAuthAppResponse['scopes']>
  readonly registration_type: OAuthAppResponse['registration_type']
}

export async function getAuthorizedApps({ slug }: AuthorizedAppsVariables) {
  if (!slug) throw new Error('Organization slug is required')

  const { data, error } = await get('/platform/organizations/{slug}/oauth/apps', {
    params: { path: { slug }, query: { type: 'authorized' } },
  })

  if (error) handleError(error)
  // The spec merges the published and authorized app shapes into one response schema.
  const apps: readonly OAuthAppResponse[] = data
  return apps as readonly AuthorizedApp[]
}

export type AuthorizedAppsData = Awaited<ReturnType<typeof getAuthorizedApps>>
export type AuthorizedAppsError = StudioError

export const useAuthorizedAppsQuery = <TData = AuthorizedAppsData>(
  { slug }: AuthorizedAppsVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<AuthorizedAppsData, AuthorizedAppsError, TData> = {}
) =>
  useQuery<AuthorizedAppsData, AuthorizedAppsError, TData>({
    queryKey: oauthAppKeys.authorizedApps(slug),
    queryFn: () => getAuthorizedApps({ slug }),
    enabled: enabled && typeof slug !== 'undefined',
    ...options,
  })
