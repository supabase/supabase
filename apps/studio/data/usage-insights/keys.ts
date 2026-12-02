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
}
