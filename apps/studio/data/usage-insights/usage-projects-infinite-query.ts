import { infiniteQueryOptions } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { getMockUsageProjects } from './usage-series.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export const USAGE_PROJECTS_PAGE_SIZE = 50

export type UsageProjectsVariables = { slug?: string; search?: string }

async function getUsageProjects({
  slug,
  search,
  cursor,
}: UsageProjectsVariables & { cursor?: string }) {
  if (!slug) throw new Error('slug is required')

  // TODO(usage-insights): call the usage API once it exists ("Meter · usage only" spec):
  //   GET /v1/organizations/{slug}/usage/projects?search&cursor&limit
  // Projects and branches with usage records, including deleted ones, searched server-side so
  // the filter scales to organizations with millions of projects. Branches follow their parent.
  return getMockUsageProjects({ search, cursor, limit: USAGE_PROJECTS_PAGE_SIZE })
}

export type UsageProjectsData = Awaited<ReturnType<typeof getUsageProjects>>
export type UsageProjectsError = StudioError

export const usageProjectsInfiniteQueryOptions = ({ slug, search = '' }: UsageProjectsVariables) =>
  infiniteQueryOptions({
    queryKey: usageInsightsKeys.usageProjects(slug, search),
    queryFn: ({ pageParam }) => getUsageProjects({ slug, search, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
    enabled: typeof slug !== 'undefined',
  })
