import { useParams } from '@tanstack/react-router'

import { useIsAnalyticsBucketsEnabled } from '@/data/config/project-storage-config-query'
import { useAnalyticsBucketsQuery } from '@/data/storage/analytics-buckets-query'

export const useSelectedAnalyticsBucket = () => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const bucketId = useParams({ strict: false, shouldThrow: false, select: (p) => p?.bucketId })
  const hasIcebergEnabled = useIsAnalyticsBucketsEnabled({ projectRef: ref })

  return useAnalyticsBucketsQuery(
    { projectRef: ref },
    {
      enabled: hasIcebergEnabled,
      select(data) {
        return data.find((x) => x.name === bucketId)
      },
    }
  )
}
