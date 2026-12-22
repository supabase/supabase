import type { z } from 'zod'

import {
  PROJECT_NAMES_MIN_OPT_IN_LEVEL,
  TOP_PROJECTS_PER_METRIC,
  type outputSchema,
} from './get-org-usage'
import type { OrgUsageResponse } from '@/data/usage/org-usage-query'
import type { AiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'
import { isOptInLevelAtLeast } from '@/lib/ai/opt-in-level'

type OkOutput = Extract<z.infer<typeof outputSchema>, { status: 'ok' }>
type Allocation = OrgUsageResponse['usages'][number]['project_allocations'][number]

/** Three significant digits is plenty for a share or a part of a metric, and keeps output short. */
const round = (value: number) => Number(value.toPrecision(3))

/**
 * The projects that used the most of a metric. Allocations are in the platform's raw unit while
 * `usage` is in the billed unit. The conversion comes from the metric's own raw and billed totals,
 * so it holds when the total is a maximum rather than a sum of the projects. Without a raw total
 * the allocations are scaled to add up to `usage`. Projects with no usage are left out.
 */
function topProjects(allocations: readonly Allocation[], usage: number, usageOriginal: number) {
  const used = allocations.filter((allocation) => allocation.usage > 0)
  const total = used.reduce((sum, allocation) => sum + allocation.usage, 0)
  const ranked = [...used].sort((a, b) => b.usage - a.usage)
  const billedPerRawUnit = usageOriginal > 0 ? usage / usageOriginal : usage / total

  return {
    projects: ranked.slice(0, TOP_PROJECTS_PER_METRIC).map((allocation) => ({
      ref: allocation.ref,
      name: allocation.name,
      usage: round(allocation.usage * billedPerRawUnit),
      share: round(allocation.usage / total),
    })),
    otherProjectCount: Math.max(0, ranked.length - TOP_PROJECTS_PER_METRIC),
  }
}

/**
 * Reduces the platform's usage response to what the model needs. Project names are customer-chosen
 * free text, so they are included only when the organization's opt-in level allows sharing them,
 * and never when the numbers are already for a single project.
 */
export function summarizeOrgUsage(
  response: OrgUsageResponse,
  { start, end, projectRef }: { start?: string; end?: string; projectRef?: string },
  optInLevel: AiOptInLevel
): OkOutput {
  const canShareProjects = isOptInLevelAtLeast(optInLevel, PROJECT_NAMES_MIN_OPT_IN_LEVEL)
  const projectBreakdown: OkOutput['projectBreakdown'] = projectRef
    ? 'not_applicable'
    : canShareProjects
      ? 'included'
      : 'requires_opt_in'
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
      ...(projectBreakdown === 'included'
        ? topProjects(usage.project_allocations, usage.usage, usage.usage_original)
        : { projects: [], otherProjectCount: 0 }),
    })
  }

  return {
    status: 'ok',
    spendCapEnabled: !response.usage_billing_enabled,
    range: { start: start ?? null, end: end ?? null },
    projectRef: projectRef ?? null,
    projectBreakdown,
    optInLevel,
    metrics,
    omittedUnusedMetricCount,
  }
}
