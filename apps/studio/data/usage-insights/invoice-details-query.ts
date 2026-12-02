import { queryOptions } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { getMockInvoiceDetails } from './usage-insights.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export type InvoiceDetailsVariables = {
  slug?: string
  invoiceId?: string
}

async function getInvoiceDetails({ slug, invoiceId }: InvoiceDetailsVariables) {
  if (!slug) throw new Error('slug is required')
  if (!invoiceId) throw new Error('invoiceId is required')

  // TODO(usage-insights): read from `/platform/organizations/{slug}/billing/invoices/{invoice_id}`
  // once it returns line items with their `(meter, sku)` mapping from the price book.
  return getMockInvoiceDetails(invoiceId)
}

export type InvoiceDetailsData = Awaited<ReturnType<typeof getInvoiceDetails>>
export type InvoiceDetailsError = StudioError

export const invoiceDetailsQueryOptions = ({ slug, invoiceId }: InvoiceDetailsVariables) =>
  queryOptions({
    queryKey: usageInsightsKeys.invoiceDetails(slug, invoiceId),
    queryFn: () => getInvoiceDetails({ slug, invoiceId }),
    enabled: typeof slug !== 'undefined' && typeof invoiceId !== 'undefined',
  })
