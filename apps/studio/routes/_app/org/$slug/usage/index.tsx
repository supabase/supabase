import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { Usage } from '@/components/interfaces/Organization/Usage/Usage'
import { UsageSummaryPage } from '@/components/interfaces/Organization/UsageSummary/UsageSummaryPage'
import { useUsageInsightsRevamped } from '@/hooks/misc/useUsageInsightsRevamped'

export const Route = createFileRoute('/_app/org/$slug/usage/')({
  component: OrgUsagePage,
  staticData: {
    orgLayoutTitle: 'Usage',
  },
})

function OrgUsagePage() {
  const { slug } = Route.useParams()
  const { isEnabled: isUsageInsightsRevamped, isLoading: isLoadingFlags } =
    useUsageInsightsRevamped()

  if (isLoadingFlags) {
    return (
      <PageContainer size="large" className="py-8">
        <GenericSkeletonLoader />
      </PageContainer>
    )
  }

  // Behind the flag, the revamped page replaces the per-metric charts
  if (isUsageInsightsRevamped) return <UsageSummaryPage slug={slug} />
  return <Usage />
}
