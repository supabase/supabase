import { useParams } from '@tanstack/react-router'

import { useBucketQuery } from '@/data/storage/buckets-query'

export const useSelectedBucket = () => {
  const { ref, bucketId } = useParams({ from: '/project/$ref/storage/files/buckets/$bucketId' })

  const query = useBucketQuery(
    {
      projectRef: ref,
      bucketId,
    },
    {
      enabled: !!bucketId,
    }
  )

  return query
}
