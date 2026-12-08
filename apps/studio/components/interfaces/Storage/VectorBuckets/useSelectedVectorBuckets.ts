import { useParams } from '@tanstack/react-router'

import { useVectorBucketsQuery } from '@/data/storage/vector-buckets-query'

export const useSelectedVectorBucket = () => {
  const { ref: projectRef, bucketId } = useParams({
    from: '/project/$ref/storage/vectors/buckets/$bucketId',
  })

  return useVectorBucketsQuery(
    { projectRef },
    {
      select(data) {
        return data.vectorBuckets.find((x) => x.vectorBucketName === bucketId)
      },
    }
  )
}
