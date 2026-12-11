import type { PermissionAction } from '@supabase/shared-types/out/constants'
import { useQuery, type QueryClient } from '@tanstack/react-query'
import { useIsLoggedIn } from 'common'
import type jsonLogic from 'json-logic-js'

import { permissionKeys } from './keys'
import { isAuthFailure } from '@/data/error-classification'
import { get, handleError } from '@/data/fetchers'
import { IS_PLATFORM } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export interface Permission {
  actions: PermissionAction[]
  condition: jsonLogic.RulesLogic
  organization_slug: string
  resources: string[]
  restrictive?: boolean
  /**
   * Projects the row is limited to. Organization-wide rows arrive as [] or null — the API
   * contract is nullable and some view-synthesized rows serialize as null.
   */
  project_refs: string[] | null
}

export type PermissionsResponse = Permission[]

export async function getPermissions(signal?: AbortSignal) {
  const { data, error } = await get('/platform/profile/permissions', { signal })
  if (error) {
    handleError(error, {
      // A session that is signed out, expired, or not through MFA yet gets a 401 or 403 here
      shouldReport: (err) => !isAuthFailure(err),
      sentryContext: {
        tags: {
          permissionsQuery: true,
        },
        contexts: {
          rawError: error,
        },
      },
    })
  }

  // [Joshen] TODO: Type this properly from the API
  return data as unknown as PermissionsResponse
}

export type PermissionsData = Awaited<ReturnType<typeof getPermissions>>
export type PermissionsError = StudioError

export const usePermissionsQuery = <TData = PermissionsData>({
  enabled = true,
  ...options
}: UseCustomQueryOptions<PermissionsData, PermissionsError, TData> = {}) => {
  const isLoggedIn = useIsLoggedIn()

  return useQuery<PermissionsData, PermissionsError, TData>({
    queryKey: permissionKeys.list(),
    queryFn: ({ signal }) => getPermissions(signal),
    ...options,
    enabled: IS_PLATFORM && enabled && isLoggedIn,
    staleTime: 5 * 60 * 1000,
  })
}

export function invalidatePermissionsQuery(client: QueryClient) {
  return client.invalidateQueries({ queryKey: permissionKeys.list() })
}
