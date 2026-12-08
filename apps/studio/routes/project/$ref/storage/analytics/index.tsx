import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { AnalyticsBuckets } from '@/components/interfaces/Storage/AnalyticsBuckets'
import { BucketsUpgradePlan } from '@/components/interfaces/Storage/BucketsUpgradePlan'
import { useIsAnalyticsBucketsEnabled } from '@/data/config/project-storage-config-query'
import { searchBoolean } from '@/lib/search-params'

const analyticsBucketsSearchSchema = z.object({
  new: searchBoolean(),
})

export const Route = createFileRoute('/project/$ref/storage/analytics/')({
  validateSearch: analyticsBucketsSearchSchema,
  component: StorageAnalyticsPage,
  staticData: {
    storageLayoutTitle: 'Analytics',
  },
})

function StorageAnalyticsPage() {
  const { ref: projectRef } = Route.useParams()
  const isAnalyticsBucketsEnabled = useIsAnalyticsBucketsEnabled({ projectRef })

  if (!isAnalyticsBucketsEnabled) {
    return <BucketsUpgradePlan type="analytics" />
  } else {
    return <AnalyticsBuckets />
  }
}
