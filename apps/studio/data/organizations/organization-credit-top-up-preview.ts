import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { organizationKeys } from './keys'
import type { BillingPreviewDetails } from './types'
import { handleError, post } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type CreditTopUpPreviewVariables = {
  slug?: string
  amount?: number
  billingDetails?: BillingPreviewDetails
}

export async function previewCreditTopUp({
  slug,
  amount,
  billingDetails,
}: CreditTopUpPreviewVariables) {
  if (!slug) throw new Error('slug is required')
  if (!amount) throw new Error('amount is required')

  const { data, error } = await post(`/platform/organizations/{slug}/billing/credits/preview`, {
    params: { path: { slug } },
    body: {
      amount,
      ...billingDetails,
    },
  })

  if (error) handleError(error)

  return data
}

export type CreditTopUpPreviewData = Awaited<ReturnType<typeof previewCreditTopUp>>

export const useCreditTopUpPreview = <TData = CreditTopUpPreviewData>(
  { slug, amount, billingDetails }: CreditTopUpPreviewVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<CreditTopUpPreviewData, StudioError, TData> = {}
) =>
  useQuery<CreditTopUpPreviewData, StudioError, TData>({
    queryKey: organizationKeys.creditTopUpPreview(slug, {
      amount,
      billingDetails,
    }),
    queryFn: () => previewCreditTopUp({ slug, amount, billingDetails }),
    enabled: enabled && typeof slug !== 'undefined' && typeof amount !== 'undefined',
    placeholderData: keepPreviousData,
    ...options,
  })
