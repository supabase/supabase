import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { organizationKeys } from './keys'
import type { BillingPreviewDetails } from './types'
import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type OrganizationCreationPreviewVariables = {
  tier?: string
  billingDetails?: BillingPreviewDetails
}

export type OrganizationCreationPreviewResponse = {
  currency: string
  plan_price: number
  tax: {
    currency: string
    tax_amount: number
    tax_rate_percentage: number
    total_amount_excluding_tax: number
    total_amount_including_tax: number
  } | null
  tax_status: 'calculated' | 'not_applicable' | 'failed'
  total: number
}

export async function previewOrganizationCreation({
  tier,
  billingDetails,
}: OrganizationCreationPreviewVariables) {
  if (!tier) throw new Error('tier is required')

  const { data, error } = await post(`/platform/organizations/preview-creation`, {
    body: {
      tier: tier as 'tier_pro' | 'tier_payg' | 'tier_team',
      ...billingDetails,
    },
  })

  if (error) handleError(error)

  return data as OrganizationCreationPreviewResponse
}

export type OrganizationCreationPreviewData = Awaited<
  ReturnType<typeof previewOrganizationCreation>
>

export const useOrganizationCreationPreview = <TData = OrganizationCreationPreviewData>(
  { tier, billingDetails }: OrganizationCreationPreviewVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<OrganizationCreationPreviewData, StudioError, TData> = {}
) =>
  useQuery<OrganizationCreationPreviewData, StudioError, TData>({
    queryKey: organizationKeys.creationPreview(tier, billingDetails),
    queryFn: () => previewOrganizationCreation({ tier, billingDetails }),
    enabled: enabled && typeof tier !== 'undefined',
    placeholderData: keepPreviousData,
    ...options,
  })
