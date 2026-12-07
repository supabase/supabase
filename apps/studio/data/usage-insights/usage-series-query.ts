import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import type { UsageMeterSeriesRequest } from './usage-insights.types'
import {
  DEFAULT_PROJECT_LIMIT,
  getApiInterval,
  resolveWindow,
  toUsageSeries,
} from './usage-series.adapter'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UsageSeriesVariables = { slug?: string; request?: UsageMeterSeriesRequest }

/** The spec declares `filter` and `page` as deep objects: `filter[project_ref]=in(a,b)`. */
export const usageQuerySerializer = { object: { style: 'deepObject', explode: true } } as const

/** `{meter}:{sku}` → `sku`. */
const toVariantId = (key: string) => key.split(':')[1] ?? key

/** The API takes lists as `in(a,b)` and at most 50 projects. */
export function getUsageFilter(request: UsageMeterSeriesRequest) {
  const projects = request.project_ids ?? []
  const variants = (request.skus ?? []).map(toVariantId)
  return {
    project_ref: projects.length > 0 ? `in(${projects.slice(0, 50).join(',')})` : undefined,
    variant: variants.length > 0 ? `in(${variants.join(',')})` : undefined,
  }
}

async function getUsageSeries(
  client: QueryClient,
  { slug, request }: UsageSeriesVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('slug is required')
  if (!request) throw new Error('request is required')

  const meter = (await ensureMeterCatalog(client))[request.meter]
  if (!meter) throw new Error(`Unknown meter ${request.meter}`)

  const query = {
    ...resolveWindow(request, Date.now()),
    interval: getApiInterval(request.interval),
    filter: getUsageFilter(request),
  }
  const path = { slug, meter: request.meter }

  const [usage, projects] = await Promise.all([
    get('/v2/organizations/{slug}/usage/meters/{meter}', {
      params: { path, query },
      querySerializer: usageQuerySerializer,
      grant: unguarded.migrating,
      signal,
    }),
    // The project split and the meter total come from different endpoints. The chart shows the
    // top projects and the table the page's worth, so one page covers both.
    request.group_by === 'project'
      ? get('/v2/organizations/{slug}/usage/meters/{meter}/projects', {
          params: {
            path,
            query: {
              ...query,
              page: { size: String(request.limit ?? DEFAULT_PROJECT_LIMIT) },
            },
          },
          querySerializer: usageQuerySerializer,
          grant: unguarded.migrating,
          signal,
        })
      : undefined,
  ])

  if (usage.error) handleError(usage.error)
  if (projects?.error) handleError(projects.error)
  if (!usage.data) throw new Error('Failed to load usage')

  return toUsageSeries({ request, meter, usage: usage.data, projects: projects?.data })
}

export type UsageSeriesData = Awaited<ReturnType<typeof getUsageSeries>>
export type UsageSeriesError = StudioError

export const usageSeriesQueryOptions = ({ slug, request }: UsageSeriesVariables) =>
  queryOptions({
    queryKey: usageInsightsKeys.usageSeries(slug, request),
    queryFn: ({ client, signal }) => getUsageSeries(client, { slug, request }, signal),
    enabled: typeof slug !== 'undefined' && typeof request !== 'undefined',
  })
