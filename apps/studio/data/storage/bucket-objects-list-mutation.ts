import { components } from '@/data/api'
import { handleError, post } from '@/data/fetchers'

type ListBucketObjectsParams = {
  projectRef: string
  bucketId?: string
  path: string
  options: components['schemas']['GetObjectsBody']['options']
}

export type StorageObject = components['schemas']['StorageObject_Output']

// [Joshen] Ideally we transform this into a query that uses a POST i think
export const listBucketObjects = async (
  { projectRef, bucketId, path, options }: ListBucketObjectsParams,
  signal?: AbortSignal
) => {
  if (!bucketId) throw new Error('bucketId is required')

  const { data, error } = await post('/platform/storage/{ref}/buckets/{id}/objects/list', {
    params: {
      path: {
        ref: projectRef,
        id: bucketId,
      },
    },
    body: {
      path,
      options,
    },
    signal,
  })

  if (error) handleError(error)
  return data
}

type ListBucketObjectsV2Params = {
  projectRef: string
  bucketId?: string
  prefix: string
  cursor?: string
  options?: Omit<components['schemas']['GetObjectsV2Body'], 'prefix' | 'cursor' | 'with_delimiter'>
}

/**
 * A trailing slash is required to browse a folder's contents with v2's `with_delimiter: true` —
 * without it, v2 treats e.g. "docs" as a partial name match against siblings like "docs-old"
 * rather than descending into the folder. Folding `search` onto the end turns the browse into
 * a prefix search within that folder (v2 has no separate `search` field yet).
 *
 * Slashes are stripped from `search`: "docs/" would list nested objects, which the UI would show
 * under the current folder's path, so Delete/Download could hit a different object.
 */
export const toListV2Prefix = (path: string, search?: string) => {
  const browsePrefix = path ? `${path}/` : ''
  return `${browsePrefix}${search?.replaceAll('/', '') ?? ''}`
}

export const listBucketObjectsV2 = async (
  { projectRef, bucketId, prefix, cursor, options }: ListBucketObjectsV2Params,
  signal?: AbortSignal
) => {
  if (!bucketId) throw new Error('bucketId is required')

  const { data, error } = await post('/platform/storage/{ref}/buckets/{id}/objects/list-v2', {
    params: {
      path: {
        ref: projectRef,
        id: bucketId,
      },
    },
    body: {
      prefix,
      cursor,
      with_delimiter: true,
      ...options,
    },
    signal,
  })

  if (error) handleError(error)
  return data
}
