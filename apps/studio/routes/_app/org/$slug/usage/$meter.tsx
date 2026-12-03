import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { UsageMeterPage } from '@/components/interfaces/Organization/UsageMeter/UsageMeterPage'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useUsageInsightsRevamped } from '@/hooks/misc/useUsageInsightsRevamped'

export const Route = createFileRoute('/_app/org/$slug/usage/$meter')({
  component: OrgUsageMeterPage,
  staticData: {
    orgLayoutTitle: 'Usage',
  },
})

function OrgUsageMeterPage() {
  const { slug, meter } = Route.useParams()
  const { isEnabled: isUsageInsightsRevamped, isLoading: isLoadingFlags } =
    useUsageInsightsRevamped()

  if (isLoadingFlags) {
    return (
      <PageContainer size="large" className="py-8">
        <GenericSkeletonLoader />
      </PageContainer>
    )
  }

  if (!isUsageInsightsRevamped) {
    return <UnknownInterface urlBack={`/org/${slug}/usage`} />
  }

  // The key resets local state (e.g. table sorting) when moving to another meter
  return <UsageMeterPage key={meter} slug={slug} meterId={meter} />
}
