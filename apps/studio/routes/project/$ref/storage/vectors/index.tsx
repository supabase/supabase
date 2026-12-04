import { createFileRoute } from '@tanstack/react-router'
import { IS_PLATFORM, useParams } from 'common'
import { VectorBucket as VectorBucketIcon } from 'icons'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'
import { PageContainer } from 'ui-patterns/PageContainer'
import { PageSection, PageSectionContent } from 'ui-patterns/PageSection'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { VectorsBuckets } from '@/components/interfaces/Storage/VectorBuckets'
import {
  useIsVectorBucketsEnabled,
  useProjectStorageConfigQuery,
} from '@/data/config/project-storage-config-query'

export const Route = createFileRoute('/project/$ref/storage/vectors/')({
  component: StorageVectorsPage,
  staticData: {
    storageLayoutTitle: 'Vectors',
  },
})

function StorageVectorsPage() {
  const { ref: projectRef } = useParams()
  const isVectorBucketsEnabled = useIsVectorBucketsEnabled({ projectRef })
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

  if (IS_PLATFORM && !isVectorBucketsEnabled) {
    return (
      <PageContainer>
        <PageSection>
          <PageSectionContent className="flex flex-col gap-y-8">
            <EmptyStatePresentational
              icon={VectorBucketIcon}
              title="Vector buckets are unavailable for your project"
            />
          </PageSectionContent>
        </PageSection>
      </PageContainer>
    )
  }

  if (!isVectorBucketsEnabled) return null

  return <VectorsBuckets />
}
