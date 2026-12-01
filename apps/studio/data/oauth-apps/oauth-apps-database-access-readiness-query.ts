import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'

import { oauthAppsKeys } from './keys'
import { get, handleError } from '@/data/fetchers'
import { IS_PLATFORM } from '@/lib/constants'

const readinessEndpoint =
  '/platform/organizations/{slug}/oauth/authorizations/{id}/projects/{ref}/database-access'

const readinessSchema = z.object({
  issues: z.array(
    z.enum(['project_unavailable', 'platform_unsupported', 'postgres_upgrade_required'])
  ),
  enables_ssl: z.boolean(),
})

export type OAuthDatabaseAccessReadinessVariables = { slug?: string; id?: string; ref: string }
export type OAuthDatabaseAccessReadiness = z.infer<typeof readinessSchema>
export type OAuthDatabaseAccessIssue = OAuthDatabaseAccessReadiness['issues'][number]

async function getOAuthDatabaseAccessReadiness(
  { slug, id, ref }: OAuthDatabaseAccessReadinessVariables,
  signal?: AbortSignal
) {
  if (!slug || !id) throw new Error('Organization slug and authorization ID are required')

  const { data, error } = await get(readinessEndpoint, {
    params: { path: { slug, id, ref } },
    signal,
  })
  if (error) handleError(error)

  const result = readinessSchema.safeParse(data)
  if (!result.success) {
    throw new Error('The server returned an invalid database access check.')
  }

  return result.data
}

export const oauthDatabaseAccessReadinessQueryOptions = ({
  slug,
  id,
  ref,
}: OAuthDatabaseAccessReadinessVariables) =>
  queryOptions({
    queryKey: oauthAppsKeys.databaseAccessReadiness(slug, id, ref),
    queryFn: ({ signal }) => getOAuthDatabaseAccessReadiness({ slug, id, ref }, signal),
    enabled: IS_PLATFORM && Boolean(slug && id),
    retry: false,
  })
