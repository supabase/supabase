import { getPaginatedUsersSQL, OptimizedSearchColumns, UsersCursor } from '@supabase/pg-meta'
import { InfiniteData, useInfiniteQuery } from '@tanstack/react-query'

import { authKeys } from './keys'
import type { components } from '@/data/api'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'
import { UseCustomInfiniteQueryOptions } from '@/types'

const USERS_PAGE_LIMIT = 50
type UsersData = { result: User[] }
type UsersError = StudioError
type UsersVariables = {
  projectRef?: string
  connectionString?: string | null
  page?: number
  keywords?: string
  filter?: Filter
  providers?: string[]
  sort?: 'id' | 'created_at' | 'email' | 'phone' | 'last_sign_in_at'
  order?: 'asc' | 'desc'
  /** If set, uses optimized prefix search for the specified column */
  column?: OptimizedSearchColumns
  startAt?: string

  improvedSearchEnabled?: boolean
}

export type Filter = 'verified' | 'unverified' | 'anonymous'
export type User = components['schemas']['UserBody'] & { providers: readonly string[] }

export const useUsersInfiniteQuery = <TData = UsersData>(
  {
    projectRef,
    connectionString,
    keywords,
    filter,
    providers,
    sort,
    order,
    column,

    improvedSearchEnabled = false,
  }: UsersVariables,
  {
    enabled = true,
    ...options
  }: UseCustomInfiniteQueryOptions<
    UsersData,
    UsersError,
    InfiniteData<TData>,
    readonly unknown[],
    string | number | UsersCursor | undefined
  > = {}
) => {
  const { data: project } = useSelectedProjectQuery()
  const isActive = project?.status === PROJECT_STATUS.ACTIVE_HEALTHY

  return useInfiniteQuery({
    queryKey: authKeys.usersInfinite(projectRef, {
      keywords,
      filter,
      providers,
      sort,
      order,
      column,
      improvedSearchEnabled,
    }),
    queryFn: ({ signal, pageParam }) => {
      return executeSql(
        {
          projectRef,
          connectionString,
          sqlOrigin: 'studio',
          queryName: 'users-infinite',
          sql: getPaginatedUsersSQL({
            page: column ? undefined : (pageParam as number),
            verified: filter,
            keywords,
            providers,
            sort: sort ?? 'id',
            order: order ?? 'asc',
            limit: USERS_PAGE_LIMIT,
            column,
            startAt: column ? (pageParam as string) : undefined,
            cursor: improvedSearchEnabled ? (pageParam as UsersCursor) : undefined,
            improvedSearchEnabled,
          }),
          grant: unguarded.migrating,
        },
        signal
      )
    },
    enabled: enabled && typeof projectRef !== 'undefined' && isActive,
    initialPageParam: undefined,
    getNextPageParam(lastPage, pages) {
      const hasNextPage = lastPage.result.length >= USERS_PAGE_LIMIT
      if (!hasNextPage) return undefined

      const lastItem = lastPage.result[lastPage.result.length - 1]
      if (!lastItem) return undefined

      // for improved search, we always use cursor-based pagination where the ORDER BY
      // clause is the specified sort column + the id column as a tie breaker
      if (improvedSearchEnabled) {
        const sortColumn = sort ?? 'created_at'
        return { sort: lastItem[sortColumn], id: lastItem.id } as UsersCursor
      }

      if (column) {
        return lastItem[column as Exclude<OptimizedSearchColumns, 'name'>]
      } else {
        return pages.length
      }
    },
    ...options,
  })
}
