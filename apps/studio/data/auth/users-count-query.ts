import type { OptimizedSearchColumns } from '@supabase/pg-meta'
import { getUsersCountSQL } from '@supabase/pg-meta'
import { useQuery } from '@tanstack/react-query'

import { authKeys } from './keys'
import { type Filter } from './users-infinite-query'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import { UseCustomQueryOptions } from '@/types'

type UsersCountVariables = {
  projectRef?: string
  connectionString?: string | null
  keywords?: string
  filter?: Filter
  providers?: string[]
  forceExactCount?: boolean

  /** If set, uses optimized prefix search for the specified column */
  column?: OptimizedSearchColumns
  improvedSearchEnabled?: boolean
}

export async function getUsersCount(
  {
    projectRef,
    connectionString,
    keywords,
    filter,
    providers,
    forceExactCount,
    column,
    improvedSearchEnabled,
  }: UsersCountVariables,
  signal?: AbortSignal
) {
  const sql = getUsersCountSQL({
    filter,
    keywords,
    providers,
    forceExactCount,
    column,
    improvedSearchEnabled,
  })

  const { result } = await executeSql(
    {
      projectRef,
      connectionString,
      sqlOrigin: 'studio',
      queryName: 'users-count',
      sql,
      queryKey: ['users-count'],
      grant: unguarded.migrating,
    },
    signal
  )

  const count = result?.[0]?.count
  const isEstimate = result?.[0]?.is_estimate

  if (typeof count !== 'number') {
    throw new Error('Error fetching users count')
  }

  return {
    count,
    is_estimate: isEstimate ?? true,
  }
}

export type UsersCountData = Awaited<ReturnType<typeof getUsersCount>>
export type UsersCountError = StudioError

/** [Joshen] Be wary of using this as it could potentially cause a huge load on the user's DB */
export const useUsersCountQuery = <TData = UsersCountData>(
  {
    projectRef,
    connectionString,
    keywords,
    filter,
    providers,
    forceExactCount,
    column,
    improvedSearchEnabled,
  }: UsersCountVariables,
  { enabled = true, ...options }: UseCustomQueryOptions<UsersCountData, UsersCountError, TData> = {}
) =>
  useQuery<UsersCountData, UsersCountError, TData>({
    queryKey: authKeys.usersCount(projectRef, {
      keywords,
      filter,
      providers,
      forceExactCount,
      column,
      // The flag only changes the SQL for optimized email searches with
      // keywords. Omit it otherwise so consumers that pass false and
      // consumers that omit it share one count query.
      improvedSearchEnabled:
        column === 'email' && keywords ? improvedSearchEnabled : undefined,
    }),
    queryFn: ({ signal }) =>
      getUsersCount(
        {
          projectRef,
          connectionString,
          keywords,
          filter,
          providers,
          forceExactCount,
          column,
          improvedSearchEnabled,
        },
        signal
      ),
    enabled: enabled && typeof projectRef !== 'undefined',
    ...options,
  })
