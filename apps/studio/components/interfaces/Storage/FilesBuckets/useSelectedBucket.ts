import { useQueryClient } from '@tanstack/react-query'
import { useParams } from 'common'

import { getCachedBucket, useBucketQuery } from '@/data/storage/buckets-query'

export const useSelectedBucket = () => {
  const { ref, bucketId } = useParams()
  const queryClient = useQueryClient()

  // Seed from a bucket list we've already fetched (e.g. navigating in from the buckets page) so
  // the selected bucket is available without waiting on a single-bucket GET. A deep link has no
  // cached list, so it falls back to fetching the bucket directly.
  const query = useBucketQuery(
    {
      projectRef: ref,
      bucketId,
    },
    {
      enabled: !!bucketId,
      initialData: () => getCachedBucket(queryClient, ref, bucketId)?.bucket,
      initialDataUpdatedAt: () => getCachedBucket(queryClient, ref, bucketId)?.updatedAt,
    }
  )

  return query
}
