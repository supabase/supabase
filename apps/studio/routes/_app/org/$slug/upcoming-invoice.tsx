import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { UpcomingInvoicePage } from '@/components/interfaces/Organization/UpcomingInvoice/UpcomingInvoicePage'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useUsageInsightsRevamped } from '@/hooks/misc/useUsageInsightsRevamped'

export const Route = createFileRoute('/_app/org/$slug/upcoming-invoice')({
  component: OrgUpcomingInvoicePage,
  staticData: {
    orgLayoutTitle: 'Upcoming invoice',
  },
})

function OrgUpcomingInvoicePage() {
  const { slug } = Route.useParams()
  const showBilling = useIsFeatureEnabled('billing:all')
  const { isEnabled: isUsageInsightsRevamped, isLoading: isLoadingFlags } =
    useUsageInsightsRevamped()

  if (isLoadingFlags) {
    return (
      <PageContainer size="large" className="py-8">
        <GenericSkeletonLoader />
      </PageContainer>
    )
  }

  if (!showBilling || !isUsageInsightsRevamped) {
    return <UnknownInterface urlBack={`/org/${slug}/billing`} />
  }

  return <UpcomingInvoicePage slug={slug} />
}
