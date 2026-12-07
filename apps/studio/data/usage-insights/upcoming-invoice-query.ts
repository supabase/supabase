import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import { toUpcomingInvoice, type UpcomingInvoiceOrganization } from './upcoming-invoice.adapter'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UpcomingInvoiceVariables = {
  slug?: string
  /** The endpoint doesn't serve the organization's plan or spend cap, so the page passes them. */
  organization?: UpcomingInvoiceOrganization
}

async function getUpcomingInvoice(
  client: QueryClient,
  { slug, organization }: UpcomingInvoiceVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('slug is required')
  if (!organization) throw new Error('organization is required')

  const [catalog, { data, error }] = await Promise.all([
    ensureMeterCatalog(client),
    get('/v2/organizations/{slug}/invoices/upcoming', {
      params: { path: { slug } },
      grant: unguarded.migrating,
      signal,
    }),
  ])
  if (error) handleError(error)
  if (!data) throw new Error('Upcoming invoice response is empty')

  return toUpcomingInvoice(data, catalog, organization)
}

export type UpcomingInvoiceData = Awaited<ReturnType<typeof getUpcomingInvoice>>
export type UpcomingInvoiceError = StudioError

export const upcomingInvoiceQueryOptions = ({ slug, organization }: UpcomingInvoiceVariables) =>
  queryOptions({
    queryKey: [...usageInsightsKeys.upcomingInvoice(slug), organization] as const,
    queryFn: ({ client, signal }) => getUpcomingInvoice(client, { slug, organization }, signal),
    enabled: typeof slug !== 'undefined' && typeof organization !== 'undefined',
  })
