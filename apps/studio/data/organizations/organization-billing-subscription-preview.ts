import { keepPreviousData, useQuery, UseQueryResult } from '@tanstack/react-query'

import { organizationKeys } from './keys'
import type { BillingPreviewDetails } from './types'
import { handleError, post } from '@/data/fetchers'
import type { SubscriptionTier } from '@/data/subscriptions/types'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type OrganizationBillingSubscriptionPreviewVariables = {
  organizationSlug?: string
  tier?: SubscriptionTier
  billingDetails?: BillingPreviewDetails
}

export async function previewOrganizationBillingSubscription({
  organizationSlug,
  tier,
  billingDetails,
}: OrganizationBillingSubscriptionPreviewVariables) {
  if (!organizationSlug) throw new Error('organizationSlug is required')
  if (!tier) throw new Error('tier is required')

  const { data, error } = await post(
    `/platform/organizations/{slug}/billing/subscription/preview`,
    {
      params: { path: { slug: organizationSlug } },
      body: {
        tier,
        ...billingDetails,
      },
      headers: {
        Version: '2',
      },
    }
  )

  if (error) handleError(error)

  return data
}

export type OrganizationBillingSubscriptionPreviewData = Awaited<
  ReturnType<typeof previewOrganizationBillingSubscription>
>

export type OrganizationBillingSubscriptionPreviewQueryResult = UseQueryResult<
  OrganizationBillingSubscriptionPreviewData,
  StudioError
>

export const useOrganizationBillingSubscriptionPreview = <
  TData = OrganizationBillingSubscriptionPreviewData,
>(
  { organizationSlug, tier, billingDetails }: OrganizationBillingSubscriptionPreviewVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<OrganizationBillingSubscriptionPreviewData, StudioError, TData> = {}
) =>
  useQuery<OrganizationBillingSubscriptionPreviewData, StudioError, TData>({
    queryKey: organizationKeys.subscriptionPreview(organizationSlug, tier, billingDetails),
    queryFn: () =>
      previewOrganizationBillingSubscription({ organizationSlug, tier, billingDetails }),
    enabled: enabled && typeof organizationSlug !== 'undefined' && typeof tier !== 'undefined',
    placeholderData: keepPreviousData,
    ...options,
  })
