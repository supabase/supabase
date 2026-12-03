import type {
  UsageCostSeriesRequest,
  UsageSeriesRequest,
  UsageSummaryRequest,
} from './usage-insights.types'

export const usageInsightsKeys = {
  invoiceDetails: (slug: string | undefined, invoiceId: string | undefined) =>
    ['organizations', slug, 'usage-insights', 'invoices', invoiceId] as const,
  meterCatalog: () => ['usage-insights', 'meter-catalog'] as const,
  meterBreakdown: (
    slug: string | undefined,
    params: {
      meter: string | undefined
      sku: string | null | undefined
      from: string | undefined
      to: string | undefined
      limit: number
    }
  ) =>
    [
      'organizations',
      slug,
      'usage-insights',
      'meter-breakdown',
      params.meter,
      params.sku ?? null,
      params.from,
      params.to,
      params.limit,
    ] as const,
  usageSeries: (slug: string | undefined, request: UsageSeriesRequest | undefined) =>
    ['organizations', slug, 'usage-insights', 'series', request] as const,
  usageProjects: (slug: string | undefined, search: string) =>
    ['organizations', slug, 'usage-insights', 'projects', search] as const,
  usageCycles: (slug: string | undefined) =>
    ['organizations', slug, 'usage-insights', 'cycles'] as const,
  usageSummary: (slug: string | undefined, request: UsageSummaryRequest) =>
    ['organizations', slug, 'usage-insights', 'summary', request] as const,
  usageCosts: (slug: string | undefined, request: UsageCostSeriesRequest) =>
    ['organizations', slug, 'usage-insights', 'costs', request] as const,
  fairUseStatus: (slug: string | undefined) =>
    ['organizations', slug, 'usage-insights', 'fair-use'] as const,
  upcomingInvoice: (slug: string | undefined) =>
    ['organizations', slug, 'usage-insights', 'upcoming'] as const,
  upcomingLineBreakdown: (slug: string | undefined, lineId: string | undefined, limit: number) =>
    ['organizations', slug, 'usage-insights', 'upcoming-line-breakdown', lineId, limit] as const,
}
