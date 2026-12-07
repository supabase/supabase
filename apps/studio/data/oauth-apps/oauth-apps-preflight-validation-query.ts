import { useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'

import { MAX_RETRY_FAILURE_COUNT } from '../query-client'
import { oauthAppsKeys } from './keys'
import { isOAuthRoleValidationError } from './types'
import { get, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

// Missing from the generated platform types until supabase/platform#43047 is on production, and the
// production API types check fails on edits made before then. Once the generated response type
// has `effective_app_settings`, delete this schema and read the field from it.
const effectiveAppSettingsSchema = z.object({
  grant_kind: z.enum(['organization_bound', 'member_bound']),
  project_scoping_mode: z.boolean(),
  allow_partial_grants: z.boolean(),
})

export type OAuthAppsPreflightValidationVariables = {
  slug?: string
  auth_id?: string
}

export async function getOAuthAppsPreflightValidation(
  { slug, auth_id }: OAuthAppsPreflightValidationVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('Organization slug is required')
  if (!auth_id) throw new Error('Authorization request id is required')
  const { data, error } = await get(
    '/platform/organizations/{slug}/oauth/authorizations/{id}/preflight',
    {
      params: { path: { slug, id: auth_id } },
      signal,
    }
  )

  if (error && isOAuthRoleValidationError(error)) {
    throw error
  }
  if (error) handleError(error)

  // An older server doesn't send the field: callers fall back to the app's own settings.
  const effectiveAppSettings = effectiveAppSettingsSchema.safeParse(
    'effective_app_settings' in data ? data.effective_app_settings : undefined
  )
  return {
    ...data,
    ...(effectiveAppSettings.success && { effective_app_settings: effectiveAppSettings.data }),
  }
}

export type OAuthAppsPreflightValidationData = Awaited<
  ReturnType<typeof getOAuthAppsPreflightValidation>
>
export type OAuthAppsPreflightValidationError = StudioError

export const useOAuthAppsPreflightValidationQuery = <TData = OAuthAppsPreflightValidationData>(
  { slug, auth_id }: OAuthAppsPreflightValidationVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<
    OAuthAppsPreflightValidationData,
    OAuthAppsPreflightValidationError,
    TData
  > = {}
) => {
  const queryClient = useQueryClient()
  return useQuery<OAuthAppsPreflightValidationData, OAuthAppsPreflightValidationError, TData>({
    queryKey: oauthAppsKeys.preflightValidation(slug, auth_id),
    queryFn: ({ signal }) => getOAuthAppsPreflightValidation({ slug, auth_id }, signal),
    enabled: enabled && Boolean(slug) && Boolean(auth_id),
    retry: (failureCount, error) => {
      if (isOAuthRoleValidationError(error)) return false
      const defaultOptions = queryClient.getDefaultOptions()
      if (defaultOptions.queries?.retry != null) {
        if (typeof defaultOptions.queries.retry === 'function') {
          return defaultOptions.queries.retry(failureCount, error)
        }
        if (typeof defaultOptions.queries.retry === 'number') {
          return failureCount < defaultOptions.queries.retry
        }
        return defaultOptions.queries.retry
      }
      return failureCount < MAX_RETRY_FAILURE_COUNT
    },
    ...options,
  })
}
