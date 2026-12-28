import { queryOptions } from '@tanstack/react-query'

import { listBucketObjectsV2 } from './bucket-objects-list-mutation'
import { storageKeys } from './keys'

/** Number of entries requested per folder listing */
const PAGE_LIMIT = 1000
/** Cap on how many listings the crawl issues */
const MAX_LISTINGS = 200
/** Cap on how many folders are collected */
const MAX_FOLDERS = 1000
/** How many listings are issued at a time while crawling */
const CONCURRENCY = 5

export type StorageFolder = {
  name: string
  path: string
}

export type BucketFoldersVariables = {
  projectRef?: string
  bucketId?: string
}

export type BucketFoldersData = {
  folders: StorageFolder[]
  /** True when the crawl hit its limits, so `folders` is only part of the bucket */
  isTruncated: boolean
}

/** Pages through a single folder, counting each page fetched against the shared `listingsState` */
const listFolderNames = async (
  { projectRef, bucketId, path }: { projectRef: string; bucketId: string; path: string },
  listingsState: { count: number },
  signal?: AbortSignal
): Promise<{ names: string[]; isTruncated: boolean }> => {
  const names: string[] = []
  // Without the trailing slash, v2 matches siblings that share the name as a prefix
  // (e.g. "docs" also matches "docs-old") instead of listing the folder's contents
  const prefix = path.length > 0 ? `${path}/` : ''
  let cursor: string | undefined

  while (true) {
    if (listingsState.count >= MAX_LISTINGS) {
      return { names, isTruncated: true }
    }

    listingsState.count++
    const page = await listBucketObjectsV2(
      {
        projectRef,
        bucketId,
        prefix,
        cursor,
        options: { limit: PAGE_LIMIT, sortBy: { column: 'name', order: 'asc' } },
      },
      signal
    )

    // v2 returns each folder's full path from the bucket root with a trailing slash
    // (e.g. "outer/inner/"), so keep only the last segment
    for (const folder of page.folders) {
      const name = folder.name.replace(/\/$/, '').split('/').pop()
      if (name) names.push(name)
    }

    // A cursor that doesn't advance would refetch the same page forever, so treat it as the end
    if (!page.hasNext || !page.nextCursor || page.nextCursor === cursor) {
      return { names, isTruncated: false }
    }
    cursor = page.nextCursor
  }
}

/** Crawls a bucket breadth first for every folder, stopping early once `MAX_LISTINGS`/`MAX_FOLDERS` is hit */
async function getBucketFolders(
  { projectRef, bucketId }: BucketFoldersVariables,
  signal?: AbortSignal
): Promise<BucketFoldersData> {
  if (!projectRef) throw new Error('projectRef is required')
  if (!bucketId) throw new Error('bucketId is required')

  const folders: StorageFolder[] = []
  let queue = ['']
  const listingsState = { count: 0 }
  let isTruncated = false

  while (queue.length > 0) {
    if (listingsState.count >= MAX_LISTINGS || folders.length >= MAX_FOLDERS) {
      isTruncated = true
      break
    }

    const batch = queue.slice(0, CONCURRENCY)
    queue = queue.slice(CONCURRENCY)

    const results = await Promise.all(
      batch.map(async (path) => {
        const { names, isTruncated: isPathTruncated } = await listFolderNames(
          { projectRef, bucketId, path },
          listingsState,
          signal
        )
        return { path, names, isTruncated: isPathTruncated }
      })
    )

    for (const { path, names, isTruncated: isPathTruncated } of results) {
      if (isPathTruncated) isTruncated = true
      for (const name of names) {
        const folderPath = path.length > 0 ? `${path}/${name}` : name
        folders.push({ name, path: folderPath })
        queue.push(folderPath)
      }
    }
  }

  return { folders: folders.slice(0, MAX_FOLDERS), isTruncated: isTruncated || queue.length > 0 }
}

export const bucketFoldersQueryOptions = ({ projectRef, bucketId }: BucketFoldersVariables) =>
  queryOptions({
    queryKey: storageKeys.folders(projectRef, bucketId),
    queryFn: ({ signal }) => getBucketFolders({ projectRef, bucketId }, signal),
    enabled: typeof projectRef !== 'undefined' && typeof bucketId !== 'undefined',
    // The crawl is expensive, so hold onto the result for the lifetime of a picker session
    staleTime: 60 * 1000,
  })
