import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { AwsMarketplaceOnboardingScreen } from '@/components/interfaces/Organization/CloudMarketplace/AwsMarketplaceOnboarding'
import { withAuth } from '@/hooks/misc/withAuth'
import { buildStudioPageTitle } from '@/lib/page-title'
import { searchString } from '@/lib/search-params'

const AwsMarketplaceOnboardingSearchSchema = z.object({
  buyer_id: searchString(),
})

export const Route = createFileRoute('/aws-marketplace-onboarding')({
  component: AwsMarketplaceOnboardingRoute,
  validateSearch: AwsMarketplaceOnboardingSearchSchema,
})

function AwsMarketplaceOnboardingRoute() {
  return <AwsMarketplaceOnboardingPageWithAuth />
}

const PAGE_TITLE = buildStudioPageTitle({ section: 'Link AWS Marketplace', brand: 'Supabase' })

function AwsMarketplaceOnboardingPage() {
  const { buyer_id: buyerId } = Route.useSearch()

  return (
    <>
      <title>{PAGE_TITLE}</title>
      <AwsMarketplaceOnboardingScreen buyerId={buyerId} />
    </>
  )
}

const AwsMarketplaceOnboardingPageWithAuth = withAuth(AwsMarketplaceOnboardingPage)
