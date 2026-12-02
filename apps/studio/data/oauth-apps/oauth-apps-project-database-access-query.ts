import { queryOptions } from '@tanstack/react-query'

import { oauthAppsKeys } from './keys'
import { getOAuthApprovals } from './oauth-apps-approvals-query'
import { getOAuthAppMemberGrants } from './oauth-apps-member-grants-query'
import { getOAuthDatabaseTokenAccess } from './types'
import { IS_PLATFORM } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'

export type OAuthProjectDatabaseAccessVariables = { slug?: string; projectRef?: string }
export type OAuthProjectDatabaseAccessError = StudioError

async function getOAuthProjectDatabaseAccess(
  { slug, projectRef }: OAuthProjectDatabaseAccessVariables,
  signal?: AbortSignal
) {
  if (!slug || !projectRef) throw new Error('Organization slug and project reference are required')
  const apps = new Map<
    string,
    { id: string; name: string; icon: string | null; access: 'read' | 'write' }
  >()
  let cursor: string | undefined
  do {
    const approvals = await getOAuthApprovals({ slug, cursor }, signal)
    for (const approval of approvals.data) {
      const orgGrant = approval.attributes.org_grant
      if (!getOAuthDatabaseTokenAccess(orgGrant?.approved_scopes) || !orgGrant) continue
      let hasMatchedGrant = false
      let grantCursor: string | undefined
      do {
        const grants = await getOAuthAppMemberGrants(
          {
            slug,
            appId: approval.id,
            cursor: grantCursor,
          },
          signal
        )
        for (const { id, attributes } of grants.data) {
          if (id !== orgGrant.grant_id || attributes.kind !== 'organization_bound') continue
          const approvedScopes = attributes.approved_scopes
          if (
            getOAuthDatabaseTokenAccess(approvedScopes) !==
            getOAuthDatabaseTokenAccess(orgGrant.approved_scopes)
          ) {
            throw new Error('App access changed while loading. Retry to check the current grants.')
          }
          hasMatchedGrant = true
          if (
            attributes.projects !== null &&
            !attributes.projects.some(({ ref }) => ref === projectRef)
          )
            continue
          const access = getOAuthDatabaseTokenAccess(attributes.approved_scopes)
          if (!access) continue
          const previous = apps.get(approval.id)
          apps.set(approval.id, {
            id: approval.id,
            ...approval.attributes.app,
            access: previous?.access === 'write' ? 'write' : access,
          })
        }
        grantCursor = grants.links.next
          ? (new URL(grants.links.next, 'http://localhost').searchParams.get('page[after]') ??
            undefined)
          : undefined
      } while (grantCursor)
      if (!hasMatchedGrant)
        throw new Error(
          'Could not verify an app’s project access. Retry to check the current grants.'
        )
    }
    cursor = approvals.links.next
      ? (new URL(approvals.links.next, 'http://localhost').searchParams.get('page[after]') ??
        undefined)
      : undefined
  } while (cursor)
  return [...apps.values()]
}

export type OAuthProjectDatabaseAccessData = Awaited<
  ReturnType<typeof getOAuthProjectDatabaseAccess>
>

export const oauthProjectDatabaseAccessQueryOptions = ({
  slug,
  projectRef,
}: OAuthProjectDatabaseAccessVariables) =>
  queryOptions({
    queryKey: oauthAppsKeys.projectDatabaseAccess(slug, projectRef),
    queryFn: ({ signal }) => getOAuthProjectDatabaseAccess({ slug, projectRef }, signal),
    enabled: IS_PLATFORM && Boolean(slug && projectRef),
    retry: false,
  })
