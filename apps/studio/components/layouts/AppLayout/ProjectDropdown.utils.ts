// These detail pages have a list one level below the section root. Other routes,
// such as explorer/query/$id, only have an index at the section root.
const NESTED_INDEX_ROUTES = new Set([
  'auth/templates',
  'database/pipelines',
  'database/publications',
  'database/tables',
  'settings/infrastructure',
  'settings/webhooks',
])

/**
 * Sanitizes a route for project navigation (e.g. when building href for project switch).
 * Truncates to avoid carrying project-specific dynamic path segments.
 */
export function sanitizeRoute(route: string): string {
  const routeSegments = route.split('/')

  const hasStorageBucketSegment = routeSegments.includes('$bucketId')
  const hasSecurityAdvisorSegment = routeSegments.includes('$preset')
  const hasOtherDynamicSegment = routeSegments.some((s) => s.startsWith('$') && s !== '$ref')

  const needsTruncation =
    hasStorageBucketSegment || hasSecurityAdvisorSegment || hasOtherDynamicSegment
  if (!needsTruncation) return route

  const hasNestedIndex = NESTED_INDEX_ROUTES.has(routeSegments.slice(3, 5).join('/'))
  const sliceLength = hasStorageBucketSegment || hasSecurityAdvisorSegment || hasNestedIndex ? 5 : 4
  return routeSegments.slice(0, sliceLength).join('/')
}
