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
