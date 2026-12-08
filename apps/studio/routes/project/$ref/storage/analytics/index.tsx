import { createFileRoute } from '@tanstack/react-router'
import { IS_PLATFORM } from 'common'
import { AnalyticsBucket as AnalyticsBucketIcon } from 'icons'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'
import { PageContainer } from 'ui-patterns/PageContainer'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'
import { z } from 'zod'

import { AnalyticsBuckets } from '@/components/interfaces/Storage/AnalyticsBuckets'
import {
  useIsAnalyticsBucketsEnabled,
  useProjectStorageConfigQuery,
} from '@/data/config/project-storage-config-query'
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
  const { isLoading: isLoadingStorageConfig } = useProjectStorageConfigQuery({ projectRef })

  if (isLoadingStorageConfig) {
    return (
      <PageContainer>
        <PageSection>
          <PageSectionContent>
            <GenericSkeletonLoader />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    )
  }

  if (IS_PLATFORM && !isAnalyticsBucketsEnabled) {
    return (
      <PageContainer>
        <PageSection>
          <PageSectionContent className="flex flex-col gap-y-8">
            <EmptyStatePresentational
              icon={AnalyticsBucketIcon}
              title="Analytics buckets are unavailable for your project"
            />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    )
  }

  if (!isAnalyticsBucketsEnabled) return null

  return <AnalyticsBuckets />
}
