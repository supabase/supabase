import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { z } from 'zod'

import { DiskManagementForm } from '@/components/interfaces/DiskManagement/DiskManagementForm'
import { InfrastructureTopology } from '@/components/interfaces/Settings/Infrastructure/InfrastructureTopology'
import { ReadReplicasSection } from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/ReadReplicasSection'
import type { RecommendedComputeForReadReplicas } from '@/components/interfaces/Settings/Infrastructure/ReadReplicas/recommendCompute'
import { searchBoolean, searchString } from '@/lib/search-params'

const InfrastructureSearchSchema = z.object({
  addReplica: searchBoolean(),
  upgrade: searchString(),
})

export const Route = createFileRoute('/project/$ref/settings/infrastructure/')({
  validateSearch: InfrastructureSearchSchema,
  component: InfrastructureSettings,
  staticData: { settingsLayoutTitle: 'Infrastructure' },
})

function InfrastructureSettings() {
  const [recommendedCompute, setRecommendedCompute] =
    useState<RecommendedComputeForReadReplicas | null>(null)

  return (
    <>
      <PageHeader size="default">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle>Infrastructure</PageHeaderTitle>
            <PageHeaderDescription>
              Configure compute, disk, and read replicas for your project.
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <DiskManagementForm
        overviewExtra={<InfrastructureTopology />}
        beforeScaling={<ReadReplicasSection onRecommendCompute={setRecommendedCompute} />}
        recommendedCompute={recommendedCompute}
        onRecommendedComputeApplied={() => setRecommendedCompute(null)}
      />
    </>
  )
}
