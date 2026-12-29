import { components } from '@/data/api'
import { handleError, post } from '@/data/fetchers'

type SignBucketObjectParams = {
  projectRef: string
  bucketId?: string
  path: string
  expiresIn: number
  options?: components['schemas']['GetSignedUrlBody']['options']
}
export const signBucketObject = async (
  { projectRef, bucketId, path, expiresIn, options }: SignBucketObjectParams,
  signal?: AbortSignal
) => {
  if (!bucketId) throw new Error('bucketId is required')

  const { data, error } = await post('/platform/storage/{ref}/buckets/{id}/objects/sign', {
    params: {
      path: {
        ref: projectRef,
        id: bucketId,
      },
    },
    body: { path, expiresIn, options },
    signal,
  })

  if (error) handleError(error)
  return data
}

type SignBucketObjectsParams = {
  projectRef: string
  bucketId?: string
  paths: Array<string>
  expiresIn: number
}
export const signBucketObjects = async (
  { projectRef, bucketId, paths, expiresIn }: SignBucketObjectsParams,
  signal?: AbortSignal
) => {
  if (!bucketId) throw new Error('bucketId is required')

  const { data, error } = await post('/platform/storage/{ref}/buckets/{id}/objects/sign-multi', {
    params: {
      path: {
        ref: projectRef,
        id: bucketId,
      },
    },
    body: { path: paths, expiresIn },
    signal,
  })

  // Called directly by the storage explorer state, not through a mutation
  if (error) handleError(error, { reportImmediately: true })
  return data ?? []
}
