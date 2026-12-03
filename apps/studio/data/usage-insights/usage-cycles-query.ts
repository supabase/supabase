import { queryOptions } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { getMockUsageCycles, type MockOrganizationHint } from './usage-summary.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UsageCyclesVariables = { slug?: string; hint?: MockOrganizationHint }

async function getUsageCycles({ slug, hint }: UsageCyclesVariables) {
  if (!slug) throw new Error('slug is required')
  if (!hint) throw new Error('hint is required')
  // TODO(usage-insights): GET /v1/organizations/{slug}/usage/cycles, newest first.
  return getMockUsageCycles(hint)
}

export type UsageCyclesData = Awaited<ReturnType<typeof getUsageCycles>>
export type UsageCyclesError = StudioError

export const usageCyclesQueryOptions = ({ slug, hint }: UsageCyclesVariables) =>
  queryOptions({
    queryKey: [...usageInsightsKeys.usageCycles(slug), hint] as const,
    queryFn: () => getUsageCycles({ slug, hint }),
    enabled: typeof slug !== 'undefined' && typeof hint !== 'undefined',
  })
