import { useParams } from '@tanstack/react-router'

import { useVectorBucketsQuery } from '@/data/storage/vector-buckets-query'
import { useProjectRef } from '@/hooks/misc/routeParams'

export const useSelectedVectorBucket = () => {
  const projectRef = useProjectRef()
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
