import type { z } from 'zod'

import type { outputSchema } from './get-org-usage'
import type { OrgUsageResponse } from '@/data/usage/org-usage-query'

type OkOutput = Extract<z.infer<typeof outputSchema>, { status: 'ok' }>

/**
 * Reduces the platform's usage response to aggregates. Project names and refs are left out on
 * purpose: they are customer-chosen names, and the question is about the organization's usage.
 */
export function summarizeOrgUsage(
  response: OrgUsageResponse,
  { start, end, projectRef }: { start?: string; end?: string; projectRef?: string }
): OkOutput {
  const metrics: OkOutput['metrics'] = []
  let omittedUnusedMetricCount = 0

  for (const usage of response.usages) {
    if (usage.usage === 0 && usage.cost === 0) {
      omittedUnusedMetricCount += 1
      continue
    }

    const includedQuota = usage.pricing_free_units ?? null
    metrics.push({
      metric: usage.metric,
      usage: usage.usage,
      includedQuota,
      overage:
        includedQuota === null || usage.unlimited ? null : Math.max(0, usage.usage - includedQuota),
      cost: usage.cost,
      unitPrice: usage.unit_price_desc,
      isUnlimited: usage.unlimited,
      isCapped: usage.capped,
      isAvailableInPlan: usage.available_in_plan,
      projectCount: usage.project_allocations.length,
    })
  }

  return {
    status: 'ok',
    spendCapEnabled: !response.usage_billing_enabled,
    range: { start: start ?? null, end: end ?? null },
    projectRef: projectRef ?? null,
    metrics,
    omittedUnusedMetricCount,
  }
}
