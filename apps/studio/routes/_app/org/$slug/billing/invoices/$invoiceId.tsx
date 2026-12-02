import { createFileRoute } from '@tanstack/react-router'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { InvoiceDetails } from '@/components/interfaces/Organization/InvoiceDetails/InvoiceDetails'
import { UnknownInterface } from '@/components/ui/UnknownInterface'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useUsageInsightsRevamped } from '@/hooks/misc/useUsageInsightsRevamped'

export const Route = createFileRoute('/_app/org/$slug/billing/invoices/$invoiceId')({
  component: OrgInvoiceDetailsPage,
  staticData: {
    orgLayoutTitle: 'Invoice',
  },
})

function OrgInvoiceDetailsPage() {
  const { slug, invoiceId } = Route.useParams()
  const { isEnabled: isUsageInsightsRevamped, isLoading: isLoadingFlags } =
    useUsageInsightsRevamped()
  const { billingAll: showBilling, billingInvoices: showInvoices } = useIsFeatureEnabled([
    'billing:all',
    'billing:invoices',
  ])

  if (isLoadingFlags) {
    return (
      <PageContainer size="large" className="py-8">
        <GenericSkeletonLoader />
      </PageContainer>
    )
  }

  if (!isUsageInsightsRevamped || !showBilling || !showInvoices) {
    return <UnknownInterface urlBack={`/org/${slug}/billing`} />
  }

  // The key resets row expansion and chart settings when switching between invoices
  return <InvoiceDetails key={invoiceId} slug={slug} invoiceId={invoiceId} />
}
