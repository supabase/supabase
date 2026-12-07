import { infiniteQueryOptions } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { usageQuerySerializer } from './usage-series-query'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

export const USAGE_PROJECTS_PAGE_SIZE = 50

export type UsageProjectsVariables = { slug?: string; search?: string }

/** `links.next` is a URL path with the next page's cursor in `page[after]`. */
export const getNextCursor = (next: string | null | undefined) =>
  next
    ? (new URL(next, 'http://localhost').searchParams.get('page[after]') ?? undefined)
    : undefined

// The org's current projects. Usage by deleted projects only shows up in the meter's own project
// ranking, not in this list.
async function getUsageProjects(
  { slug, search }: UsageProjectsVariables,
  cursor: string | undefined,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('slug is required')

  const { data, error } = await get('/v2/organizations/{slug}/projects', {
    params: {
      path: { slug },
      query: {
        search: search || undefined,
        page: { size: String(USAGE_PROJECTS_PAGE_SIZE), after: cursor },
      },
    },
    querySerializer: usageQuerySerializer,
    grant: unguarded.migrating,
    signal,
  })
  if (error) handleError(error)
  if (!data) throw new Error('Failed to load projects')

  return {
    projects: data.data.map((project) => ({ ref: project.id, name: project.attributes.name })),
    next_cursor: getNextCursor(data.links.next) ?? null,
    // The API doesn't count projects
    total_count: null,
  }
}

export type UsageProjectsData = Awaited<ReturnType<typeof getUsageProjects>>
export type UsageProjectsError = StudioError

export const usageProjectsInfiniteQueryOptions = ({ slug, search = '' }: UsageProjectsVariables) =>
  infiniteQueryOptions({
    queryKey: usageInsightsKeys.usageProjects(slug, search),
    queryFn: ({ pageParam, signal }) => getUsageProjects({ slug, search }, pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
    enabled: typeof slug !== 'undefined',
  })
