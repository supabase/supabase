import { getQueryClient } from '@/data/query-client'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'

/**
 * Reads the bucket an operation started on. Each read returns the latest cached value, so a
 * public/private toggle mid-operation is seen, and navigating to another bucket has no effect.
 */
export const createBucketReader = ({
  projectRef,
  bucketId,
}: {
  projectRef: string
  bucketId: string
}) => {
  const read = () => getQueryClient().getQueryData<Bucket>(storageKeys.bucket(projectRef, bucketId))
  const bucketAtStart = read()
  if (!bucketAtStart) throw new Error(`Bucket "${bucketId}" has not loaded`)

  return () => read() ?? bucketAtStart
}
