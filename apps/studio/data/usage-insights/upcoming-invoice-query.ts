import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import { getMockUpcomingInvoice } from './upcoming-invoice.mock'
import type { MockOrganizationHint } from './usage-summary.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UpcomingInvoiceVariables = {
  slug?: string
  /** Only steers the mock. The real endpoint knows the organization's plan and spend cap. */
  hint?: MockOrganizationHint
}

async function getUpcomingInvoice(client: QueryClient, { slug, hint }: UpcomingInvoiceVariables) {
  if (!slug) throw new Error('slug is required')
  if (!hint) throw new Error('hint is required')
  // TODO(usage-insights): call the usage API once it exists (spec: "Build the Upcoming invoice
  // page"):
  //   GET /v1/organizations/{slug}/usage/upcoming
  // The billing provider's upcoming invoice (fixed lines, credits, invoice date, period), merged
  // with each usage line's so-far and projected usage and cost, the projection basis, the quota
  // crossing date and daily actual and projected costs, all computed server-side.
  return getMockUpcomingInvoice(await ensureMeterCatalog(client), hint)
}

export type UpcomingInvoiceData = Awaited<ReturnType<typeof getUpcomingInvoice>>
export type UpcomingInvoiceError = StudioError

export const upcomingInvoiceQueryOptions = ({ slug, hint }: UpcomingInvoiceVariables) =>
  queryOptions({
    queryKey: [...usageInsightsKeys.upcomingInvoice(slug), hint] as const,
    queryFn: ({ client }) => getUpcomingInvoice(client, { slug, hint }),
    enabled: typeof slug !== 'undefined' && typeof hint !== 'undefined',
  })
