import { components } from '@/data/api'
import { handleError, post } from '@/data/fetchers'

type BucketObjectPublicUrlParams = {
  projectRef: string
  bucketId?: string
  path: string
  options?: components['schemas']['GetSignedUrlBody']['options']
}
export const getPublicUrlForBucketObject = async (
  { projectRef, bucketId, path, options }: BucketObjectPublicUrlParams,
  signal?: AbortSignal
) => {
  if (!bucketId) throw new Error('bucketId is required')

  const { data, error } = await post('/platform/storage/{ref}/buckets/{id}/objects/public-url', {
    params: {
      path: {
        ref: projectRef,
        id: bucketId,
      },
    },
    body: { path, options },
    signal,
  })

  if (error) handleError(error)
  return data
}
