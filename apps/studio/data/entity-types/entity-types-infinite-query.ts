import { getEntityTypesSQL } from '@supabase/pg-meta'
import { InfiniteData, QueryClient, useInfiniteQuery } from '@tanstack/react-query'

import { ENTITY_TYPE } from './entity-type-constants'
import { entityTypeKeys } from './keys'
import { unguarded } from '@/data/fetchers'
import { SCHEMA_DATA_STALE_TIME } from '@/data/schema-data-stale-time'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomInfiniteQueryOptions } from '@/types'

export type EntityTypesVariables = {
  projectRef?: string
  connectionString?: string | null
  schemas?: string[]
  search?: string
  limit?: number
  page?: number
  sort?: 'alphabetical' | 'grouped-alphabetical'
  filterTypes?: string[]
  excludePartitions?: boolean
  parentId?: number
  /** Adds `columns_count` and, for tables, `live_rows_estimate`, `bytes` and `size` */
  enrich?: boolean
}

export interface Entity {
  id: number
  schema: string
  name: string
  type: ENTITY_TYPE
  comment: string | null
  rls_enabled: boolean
  is_partition: boolean
  /** Only present when requested with `enrich` */
  columns_count?: number
  /** Only present when requested with `enrich`; null for entities that aren't tables */
  live_rows_estimate?: number | null
  bytes?: number | null
  size?: string | null
}

export type EntityTypesResponse = {
  data: {
    entities: Entity[]
    count: number
  }
}

export async function getEntityTypes(
  {
    projectRef,
    connectionString,
    schemas = ['public'],
    search,
    limit = 100,
    page = 0,
    sort = 'alphabetical',
    filterTypes = Object.values(ENTITY_TYPE),
    excludePartitions,
    parentId,
    enrich,
  }: EntityTypesVariables,
  signal?: AbortSignal
) {
  const sql = getEntityTypesSQL({
    schemas,
    sort,
    filterTypes,
    excludePartitions,
    parentId,
    search,
    limit,
    page,
    enrich,
  })

  const { result } = await executeSql(
    {
      projectRef,
      connectionString,
      sqlOrigin: 'studio',
      queryName: 'entity-types',
      sql,
      queryKey: ['entity-types', ...schemas, page],
      grant: unguarded.migrating,
    },
    signal
  )

  return result[0] as EntityTypesResponse
}

export type EntityTypesData = Awaited<ReturnType<typeof getEntityTypes>>
export type EntityTypesError = StudioError

export const useEntityTypesQuery = <TData = EntityTypesData>(
  {
    projectRef,
    connectionString,
    schemas = ['public'],
    search,
    limit = 100,
    sort,
    filterTypes,
    excludePartitions,
    parentId,
    enrich,
  }: Omit<EntityTypesVariables, 'page'>,
  {
    enabled = true,
    ...options
  }: UseCustomInfiniteQueryOptions<
    EntityTypesData,
    EntityTypesError,
    InfiniteData<TData>,
    readonly unknown[],
    number | undefined
  > = {}
) => {
  return useInfiniteQuery({
    queryKey: entityTypeKeys.list(projectRef, {
      schemas,
      search,
      sort,
      limit,
      filterTypes,
      excludePartitions,
      parentId,
      enrich,
    }),
    queryFn: ({ signal, pageParam }) =>
      getEntityTypes(
        {
          projectRef,
          connectionString,
          schemas,
          search,
          limit,
          page: pageParam,
          sort,
          filterTypes,
          excludePartitions,
          parentId,
          enrich,
        },
        signal
      ),
    enabled: enabled && typeof projectRef !== 'undefined',
    staleTime: SCHEMA_DATA_STALE_TIME,
    initialPageParam: undefined,
    getNextPageParam(lastPage, pages) {
      const page = pages.length
      const currentTotalCount = page * limit
      const totalCount = lastPage.data.count

      if (currentTotalCount >= totalCount) {
        return undefined
      }

      return page
    },
    ...options,
  })
}

export function prefetchEntityTypes(
  client: QueryClient,
  {
    projectRef,
    connectionString,
    schemas = ['public'],
    search,
    limit = 100,
    sort,
    filterTypes,
    excludePartitions,
  }: Omit<EntityTypesVariables, 'page'>
) {
  return client.prefetchInfiniteQuery({
    queryKey: entityTypeKeys.list(projectRef, {
      schemas,
      search,
      sort,
      limit,
      filterTypes,
      excludePartitions,
    }),
    initialPageParam: 0,
    queryFn: ({ signal, pageParam }) =>
      getEntityTypes(
        {
          projectRef,
          connectionString,
          schemas,
          search,
          limit,
          page: pageParam,
          sort,
          filterTypes,
          excludePartitions,
        },
        signal
      ),
  })
}
