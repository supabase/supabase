import { useParams } from '@tanstack/react-router'

import { useVectorBucketsQuery } from '@/data/storage/vector-buckets-query'

export const useSelectedVectorBucket = () => {
  const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const bucketId = useParams({ strict: false, shouldThrow: false, select: (p) => p?.bucketId })

  return useVectorBucketsQuery(
    { projectRef },
    {
      select(data) {
        return data.vectorBuckets.find((x) => x.vectorBucketName === bucketId)
      },
    }
  )
}
