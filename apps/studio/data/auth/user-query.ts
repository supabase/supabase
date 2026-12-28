import { getUserSQL } from '@supabase/pg-meta'
import { InfiniteData, QueryClient, useQuery, useQueryClient } from '@tanstack/react-query'

import { authKeys } from './keys'
import { User } from './users-infinite-query'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import { UUID_REGEX } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'
import { UseCustomQueryOptions } from '@/types'

type UserVariables = {
  projectRef?: string
  connectionString?: string | null
  userId?: string | null
}

export async function getUser(
  { projectRef, connectionString, userId }: UserVariables,
  signal?: AbortSignal
) {
  if (!userId) throw new Error('UserID is required')
  if (!UUID_REGEX.test(userId)) throw new Error('Invalid user ID format')

  const sql = getUserSQL(userId)

  const { result } = await executeSql(
    {
      projectRef,
      connectionString,
      sql,
      sqlOrigin: 'studio',
      queryName: 'user',
      queryKey: [`user-${userId}`],
      grant: unguarded.migrating,
    },
    signal
  )

  const user = result[0] as User | undefined
  return user ?? null
}

export type UserData = Awaited<ReturnType<typeof getUser>>
export type UserError = StudioError

/**
 * Finds a user in any cached users list for the project, so opening a user from the list doesn't
 * need its own request. Returns the most recently fetched match.
 */
export const getCachedUser = (
  queryClient: QueryClient,
  projectRef?: string,
  userId?: string | null
): { user: User; updatedAt: number } | undefined => {
  if (!projectRef || !userId) return undefined

  let match: { user: User; updatedAt: number } | undefined
  for (const query of queryClient.getQueryCache().findAll({
    queryKey: authKeys.usersInfinite(projectRef),
  })) {
    // An invalidated list is known to be out of date, e.g. after the user was edited or deleted
    if (query.state.isInvalidated) continue

    // Loading another page advances `dataUpdatedAt` without refetching the earlier pages, so only
    // the last page's rows are known to be as fresh as that timestamp
    const pages = (query.state.data as InfiniteData<{ result: User[] }> | undefined)?.pages
    const user = pages?.at(-1)?.result.find((u) => u.id === userId)
    // The improved search list omits `updated_at`, which the user panel shows, so it can't stand in
    if (user?.updated_at !== undefined && (!match || query.state.dataUpdatedAt > match.updatedAt)) {
      match = { user, updatedAt: query.state.dataUpdatedAt }
    }
  }
  return match
}

export const useUserQuery = <TData = UserData>(
  { projectRef, connectionString, userId }: UserVariables,
  { enabled = true, ...options }: UseCustomQueryOptions<UserData, UserError, TData> = {}
) => {
  const queryClient = useQueryClient()

  return useQuery<UserData, UserError, TData>({
    queryKey: authKeys.user(projectRef, userId),
    queryFn: ({ signal }) => getUser({ projectRef, connectionString, userId }, signal),
    // Seed from a users list we've already fetched. The seed counts as fresh only as long as the
    // list is, so an older list is refreshed with a single-user request.
    initialData: () => getCachedUser(queryClient, projectRef, userId)?.user,
    initialDataUpdatedAt: () => getCachedUser(queryClient, projectRef, userId)?.updatedAt,
    enabled: enabled && typeof projectRef !== 'undefined',
    ...options,
  })
}
