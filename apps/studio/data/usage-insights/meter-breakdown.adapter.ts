import type { components } from 'api-types'

import { getBucketAggregation } from './meter-catalog.utils'
import type {
  MeterBreakdown,
  MeterBreakdownDay,
  MeterBreakdownProject,
  MeterCatalogEntry,
} from './usage-insights.types'

export type UsageMeterResponse = components['schemas']['V2GetUsageMeterResponse_Output']
export type UsageMeterProjectsResponse =
  components['schemas']['V2ListUsageMeterProjectsResponse_Output']

/**
 * One entry per day. The running total follows how the meter combines hours: summed for flows, the
 * peak for `gauge_max`, and the latest value for levels and `gauge_last` (which aren't running
 * totals).
 */
export function toMeterBreakdownDays(
  response: UsageMeterResponse,
  meter: MeterCatalogEntry
): MeterBreakdownDay[] {
  const aggregation = getBucketAggregation(meter)
  let cumulative = 0

  return response.data.map(({ attributes }) => {
    if (aggregation === 'sum') cumulative += attributes.value
    else if (aggregation === 'max') cumulative = Math.max(cumulative, attributes.value)
    else cumulative = attributes.value

    return {
      date: attributes.timestamp.slice(0, 10),
      usage: attributes.value,
      cumulative_usage: cumulative,
    }
  })
}

/**
 * The project split of the meter. The usage API serves usage only, so project costs are left to
 * the caller, which splits the line's amount by share of usage.
 */
export function toMeterBreakdown(
  {
    meter: meterResponse,
    projects: projectsResponse,
  }: { meter: UsageMeterResponse; projects: UsageMeterProjectsResponse },
  meter: MeterCatalogEntry,
  { sku, from, to }: { sku: string | null; from: string; to: string }
): MeterBreakdown {
  const projects: MeterBreakdownProject[] = projectsResponse.data.map((project) => ({
    ref: project.id,
    // Deleted projects have no name any more
    name: project.attributes.name ?? project.id,
    usage: project.attributes.value,
    // Filled in by the caller, see above
    cost: 0,
  }))

  const listed = projects.reduce((total, project) => total + project.usage, 0)
  const restUsage = Math.max(0, meterResponse.meta.total - listed)
  const hasMore = projectsResponse.links.next !== null

  return {
    meter: meter.meter,
    sku,
    from,
    to,
    interval: 'day',
    days: toMeterBreakdownDays(meterResponse, meter),
    projects,
    // The page size is the limit: more pages means projects beyond it, and their number isn't served
    others: hasMore ? { count: null, usage: restUsage, cost: 0 } : null,
  }
}
