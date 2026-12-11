import pgMeta, { getTablesPaginatedSql, type PGTable } from '@supabase/pg-meta'
import { InfiniteData, queryOptions, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { sortBy } from 'lodash'
import { z } from 'zod'

import { tableKeys } from './keys'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { SafePostgresTable } from '@/lib/postgres-types'
import type { UseCustomInfiniteQueryOptions, UseCustomQueryOptions } from '@/types'

export type TablesVariables = {
  projectRef?: string
  connectionString?: string | null
  schema?: string
  /** Defaults to false */
  includeColumns?: boolean
  sortByProperty?: keyof PGTable
}

const pgMetaTablesList = pgMeta.tables.list()
export type TablesData = z.infer<typeof pgMetaTablesList.zod>

export async function getTables(
  {
    projectRef,
    connectionString,
    schema,
    includeColumns = false,
    sortByProperty = 'name',
  }: TablesVariables,
  signal?: AbortSignal
) {
  if (!projectRef) throw new Error('projectRef is required')
  const sql = pgMeta.tables.list({
    includeColumns,
    includedSchemas: schema ? [schema] : undefined,
  }).sql
  const queryKey = ['tables', schema]

  const { result } = await executeSql(
    {
      projectRef,
      connectionString,
      sql,
      sqlOrigin: 'studio',
      queryName: 'tables',
      queryKey,
      grant: unguarded.migrating,
    },
    signal
  )
  // Sort the data if the sortByName option is true
  if (Array.isArray(result) && sortByProperty) {
    return sortBy(result, (t) => t[sortByProperty]) as SafePostgresTable[]
  }
  return result as SafePostgresTable[]
}

export type TablesError = StudioError

export const tablesQueryOptions = <TData = TablesData>({
  projectRef,
  connectionString,
  schema,
  includeColumns,
  sortByProperty,
}: TablesVariables) =>
  // eslint-disable-next-line @tanstack/query/exhaustive-deps -- connectionString and sortByProperty do not key separate table lists
  queryOptions<TablesData, TablesError, TData>({
    queryKey: tableKeys.list(projectRef, schema, { includeColumns }),
    queryFn: ({ signal }) =>
      getTables({ projectRef, connectionString, schema, includeColumns, sortByProperty }, signal),
    enabled: typeof projectRef !== 'undefined',
  })

export const useTablesQuery = <TData = TablesData>(
  vars: TablesVariables,
  { enabled = true, ...options }: UseCustomQueryOptions<TablesData, TablesError, TData> = {}
) => {
  return useQuery<TablesData, TablesError, TData>({
    ...tablesQueryOptions<TData>(vars),
    enabled: enabled && typeof vars.projectRef !== 'undefined',
    ...options,
  })
}

export type InfiniteTablesVariables = Pick<
  TablesVariables,
  'projectRef' | 'connectionString' | 'schema' | 'includeColumns'
> & {
  pageSize?: number
  nameFilter?: string
}

export async function getTablesPage(
  {
    projectRef,
    connectionString,
    schema,
    includeColumns = false,
    limit,
    afterOid,
    nameFilter,
  }: Pick<TablesVariables, 'projectRef' | 'connectionString' | 'schema' | 'includeColumns'> & {
    limit: number
    afterOid: number
    nameFilter?: string
  },
  signal?: AbortSignal
) {
  if (!projectRef) {
    throw new Error('projectRef is required')
  }

  const sql = getTablesPaginatedSql({ schema, includeColumns, limit, afterOid, nameFilter })

  const { result } = await executeSql(
    {
      projectRef,
      connectionString,
      sqlOrigin: 'studio',
      queryName: 'tables-infinite',
      sql,
      queryKey: [
        `project:${projectRef}`,
        `schema:${schema}`,
        `infinite_tables`,
        includeColumns ? 'with_columns' : null,
        nameFilter ? `search:${nameFilter}` : null,
        limit ? `page_size:${limit}` : null,
        afterOid ? `after:${afterOid}` : null,
      ],
      grant: unguarded.migrating,
    },
    signal
  )

  return result as SafePostgresTable[]
}

export const useInfiniteTablesQuery = <TData = InfiniteData<SafePostgresTable[]>>(
  {
    projectRef,
    connectionString,
    schema,
    includeColumns,
    pageSize = 50,
    nameFilter,
  }: InfiniteTablesVariables,
  {
    enabled = true,
    ...options
  }: UseCustomInfiniteQueryOptions<TablesData, TablesError, TData, readonly unknown[], number> = {}
) => {
  return useInfiniteQuery({
    queryKey: tableKeys.infiniteList(projectRef, schema, { includeColumns, pageSize, nameFilter }),
    queryFn: ({ signal, pageParam }) =>
      getTablesPage(
        {
          projectRef,
          connectionString,
          schema,
          includeColumns,
          limit: pageSize,
          afterOid: pageParam,
          nameFilter,
        },
        signal
      ),
    enabled: enabled && typeof projectRef !== 'undefined',
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.length < pageSize ? undefined : lastPage[lastPage.length - 1].id,
    ...options,
  })
}
