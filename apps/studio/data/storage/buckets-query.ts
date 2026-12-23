import {
  InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { components } from 'api-types'
import { useCallback, useSyncExternalStore } from 'react'

import { getBucketNumberEstimate, getBucketNumberEstimateKey } from './buckets-max-size-limit-query'
import { storageKeys } from './keys'
import { get, handleError } from '@/data/fetchers'
import { MAX_RETRY_FAILURE_COUNT } from '@/data/query-client'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { PROJECT_STATUS } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'
import { isStudioError } from '@/lib/errors/studio-errors'
import { type UseCustomInfiniteQueryOptions, type UseCustomQueryOptions } from '@/types'

export type BucketsVariables = { projectRef?: string }

export type Bucket = components['schemas']['StorageBucketResponse_Output']

type GetBucketParams = {
  projectRef?: string
  bucketId?: string
}

async function getBucket({ projectRef, bucketId }: GetBucketParams, signal?: AbortSignal) {
  if (!projectRef) throw new Error('projectRef is required')
  if (!bucketId) throw new Error('bucketId is required')

  const { data, error } = await get('/platform/storage/{ref}/buckets/{id}', {
    params: {
      path: { ref: projectRef, id: bucketId },
    },
    signal,
  })

  if (error) handleError(error)
  return data
}

type BucketSortColumn = 'id' | 'name' | 'updated_at' | 'created_at'
type BucketSortOrder = 'asc' | 'desc'

type BucketListPagination = {
  page?: number
  limit?: number
  sortColumn?: BucketSortColumn
  sortOrder?: BucketSortOrder
  search?: string
}

export type BucketsListPaginatedVariables = BucketsVariables & BucketListPagination

const DEFAULT_PAGE_SIZE = 100
const DEFAULT_SORT_COLUMN: BucketSortColumn = 'created_at'
const DEFAULT_SORT_ORDER: BucketSortOrder = 'desc'

const getBucketsPaginated = async (
  {
    projectRef,
    page = 0,
    limit = DEFAULT_PAGE_SIZE,
    sortColumn = DEFAULT_SORT_COLUMN,
    sortOrder = DEFAULT_SORT_ORDER,
    search,
  }: BucketsListPaginatedVariables,
  signal?: AbortSignal
) => {
  if (!projectRef) throw new Error('projectRef is required')

  const offset = page * limit
  const trimmedSearch = search?.trim()
  const resolvedSearch = !!trimmedSearch && trimmedSearch.length > 0 ? trimmedSearch : undefined

  const { data, error } = await get('/platform/storage/{ref}/buckets', {
    params: {
      path: { ref: projectRef },
      query: {
        limit,
        offset,
        sortColumn,
        sortOrder,
        search: resolvedSearch,
      },
    },
    signal,
  })

  if (error) handleError(error)
  return data
}

type BucketData = Awaited<ReturnType<typeof getBucket>>
export type BucketsWithPaginationData = Awaited<ReturnType<typeof getBucketsPaginated>>
export type BucketsError = StudioError

export const useBucketQuery = <TData = BucketData>(
  { projectRef, bucketId }: GetBucketParams,
  { enabled = true, ...options }: UseCustomQueryOptions<BucketData, BucketsError, TData>
) => {
  const { data: project } = useSelectedProjectQuery()
  const isActive = project?.status === PROJECT_STATUS.ACTIVE_HEALTHY

  return useQuery<BucketData, BucketsError, TData>({
    queryKey: storageKeys.bucket(projectRef, bucketId),
    queryFn: ({ signal }) => getBucket({ projectRef, bucketId }, signal),
    enabled: enabled && !!bucketId && isActive,
    ...options,
    retry: shouldRetryBucketsQuery,
  })
}

export const useBucketNumberEstimateQuery = (
  { projectRef }: BucketsVariables,
  { enabled = true, ...options }: UseCustomQueryOptions<number | undefined, StudioError> = {}
) => {
  const { data: project } = useSelectedProjectQuery()
  const connectionString = project?.connectionString

  return useQuery<number | undefined, StudioError>({
    // Query remains functionally the same even if connectionString changes
    queryKey: getBucketNumberEstimateKey(projectRef),
    queryFn: () =>
      getBucketNumberEstimate({
        projectRef,
        connectionString,
      }),
    enabled: enabled && !!projectRef,
    ...options,
  })
}

export const usePaginatedBucketsQuery = <TData = BucketsWithPaginationData>(
  { projectRef, ...params }: Omit<BucketsListPaginatedVariables, 'page'>,
  {
    enabled = true,
    ...options
  }: UseCustomInfiniteQueryOptions<
    BucketsWithPaginationData,
    BucketsError,
    InfiniteData<TData>,
    readonly unknown[],
    number
  > = {}
) => {
  const { data: project } = useSelectedProjectQuery()
  const isActive = project?.status === PROJECT_STATUS.ACTIVE_HEALTHY

  const { placeholderData, ...restOptions } = options
  const resolvedPlaceholderData = placeholderData ?? keepPreviousData

  return useInfiniteQuery({
    queryKey: storageKeys.bucketsList(projectRef, params),
    queryFn: ({ signal, pageParam }) =>
      getBucketsPaginated({ projectRef, page: pageParam, ...params }, signal),
    enabled: enabled && typeof projectRef !== 'undefined' && isActive,
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const nextPageNumber = pages.length
      const limit = params.limit ?? DEFAULT_PAGE_SIZE

      const lastPageCount = lastPage.length
      if (lastPageCount < limit) return undefined
      return nextPageNumber
    },
    ...restOptions,
    placeholderData: resolvedPlaceholderData,
    retry: shouldRetryBucketsQuery,
  })
}

/**
 * Finds a bucket in any cached bucket list for the project. Lists are keyed by their sort, search
 * and page size, so match on the list prefix rather than one exact key. Returns the most recently
 * fetched match so callers can seed a single-bucket query without an extra GET.
 */
export const getCachedBucket = (
  queryClient: QueryClient,
  projectRef?: string,
  bucketId?: string
): { bucket: Bucket; updatedAt: number } | undefined => {
  if (!projectRef || !bucketId) return undefined

  let match: { bucket: Bucket; updatedAt: number } | undefined
  for (const query of queryClient.getQueryCache().findAll({
    queryKey: storageKeys.bucketsLists(projectRef),
  })) {
    // An invalidated list is known to be out of date (e.g. after an edit or delete) and keeps its
    // old data if the refetch fails, so it must not stand in for a fresh single-bucket fetch
    if (query.state.isInvalidated) continue

    const pages = (query.state.data as InfiniteData<Bucket[]> | undefined)?.pages
    const bucket = pages?.flat().find((b) => b.id === bucketId)
    if (bucket && (!match || query.state.dataUpdatedAt > match.updatedAt)) {
      match = { bucket, updatedAt: query.state.dataUpdatedAt }
    }
  }
  return match
}

/**
 * Tries to get the bucket info from the cache first. If not found, fetches
 * from remote by name.
 */
export const useBucketInfoQueryPreferCached = (bucketId?: string, projectRef?: string) => {
  const queryClient = useQueryClient()

  // Subscribe to the query cache so a refreshed or invalidated list re-renders this hook, rather
  // than pinning the first match for as long as the component stays mounted. The snapshot is the
  // bucket object held in the cache, so it only changes when the cached data does.
  const cachedBucketInfo = useSyncExternalStore(
    useCallback((onChange) => queryClient.getQueryCache().subscribe(onChange), [queryClient]),
    () => getCachedBucket(queryClient, projectRef, bucketId)?.bucket,
    () => undefined
  )

  const shouldFetchBucketInfo = !!bucketId && !cachedBucketInfo
  const { data: remoteBucketInfo } = useBucketQuery(
    {
      projectRef,
      bucketId,
    },
    {
      enabled: shouldFetchBucketInfo,
    }
  )

  if (!bucketId) return undefined
  return cachedBucketInfo ?? remoteBucketInfo
}

export const shouldRetryBucketsQuery = (failureCount: number, error: unknown) => {
  if (isStudioError(error)) {
    // Client errors (e.g. 402 for a restricted project, 404 for a deleted bucket) will never
    // succeed on retry. Rate limits (429) are still retried.
    if (error.code !== undefined && error.code >= 400 && error.code < 500 && error.code !== 429) {
      return false
    }

    if (
      error.message.includes('Missing tenant config') ||
      error.message.includes('Project has no active API keys')
    ) {
      return false
    }
  }

  if (failureCount < MAX_RETRY_FAILURE_COUNT) {
    return true
  }

  return false
}
