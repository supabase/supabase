import { useParams } from '@tanstack/react-router'

import { useBucketQuery } from '@/data/storage/buckets-query'
import { useProjectRef } from '@/hooks/misc/routeParams'

export const useSelectedBucket = () => {
  const ref = useProjectRef()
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
