import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { toInvoiceDetails } from './invoice-details.adapter'
import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

export type InvoiceDetailsVariables = {
  slug?: string
  invoiceId?: string
}

async function getInvoiceDetails(
  client: QueryClient,
  { slug, invoiceId }: InvoiceDetailsVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('slug is required')
  if (!invoiceId) throw new Error('invoiceId is required')

  const [catalog, { data, error }] = await Promise.all([
    ensureMeterCatalog(client),
    get('/v2/organizations/{slug}/invoices/{invoice_id}', {
      params: { path: { slug, invoice_id: invoiceId } },
      grant: unguarded.migrating,
      signal,
    }),
  ])
  if (error) handleError(error)
  if (!data) throw new Error('Invoice response is empty')

  return toInvoiceDetails(data, catalog)
}

export type InvoiceDetailsData = Awaited<ReturnType<typeof getInvoiceDetails>>
export type InvoiceDetailsError = StudioError

export const invoiceDetailsQueryOptions = ({ slug, invoiceId }: InvoiceDetailsVariables) =>
  queryOptions({
    queryKey: usageInsightsKeys.invoiceDetails(slug, invoiceId),
    queryFn: ({ client, signal }) => getInvoiceDetails(client, { slug, invoiceId }, signal),
    enabled: typeof slug !== 'undefined' && typeof invoiceId !== 'undefined',
  })
