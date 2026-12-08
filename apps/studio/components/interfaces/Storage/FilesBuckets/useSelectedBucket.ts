import { useParams } from '@tanstack/react-router'

import { useBucketQuery } from '@/data/storage/buckets-query'

export const useSelectedBucket = () => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const bucketId = useParams({ strict: false, shouldThrow: false, select: (p) => p?.bucketId })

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
