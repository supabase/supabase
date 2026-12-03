import { queryOptions } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { getMockFairUseStatus, type MockOrganizationHint } from './usage-summary.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export type FairUseStatusVariables = { slug?: string; hint?: MockOrganizationHint }

async function getFairUseStatus({ slug, hint }: FairUseStatusVariables) {
  if (!slug) throw new Error('slug is required')
  if (!hint) throw new Error('hint is required')
  // TODO(usage-insights): GET /v1/organizations/{slug}/usage/fair-use. Today the organization's
  // `restriction_status` and `restriction_data.grace_period_end` carry part of this; the watch
  // period end and the quota that started the grace period are missing.
  return getMockFairUseStatus(hint)
}

export type FairUseStatusData = Awaited<ReturnType<typeof getFairUseStatus>>
export type FairUseStatusError = StudioError

export const fairUseStatusQueryOptions = ({ slug, hint }: FairUseStatusVariables) =>
  queryOptions({
    queryKey: [...usageInsightsKeys.fairUseStatus(slug), hint] as const,
    queryFn: () => getFairUseStatus({ slug, hint }),
    enabled: typeof slug !== 'undefined' && typeof hint !== 'undefined',
  })
