import { useRouterState } from '@tanstack/react-router'

// Synthetic catch-all splats mounted by `tests/lib/custom-render.tsx`.
// None of these exist in `routeTree.gen.ts` (real splats are `/org/_/$` and `/project/_/$`).
const SYNTHETIC_CATCHALL_ROUTE_IDS = new Set([
  '__root__',
  '/$',
  '/project/$ref/$',
  '/project/$ref/functions/$functionSlug/$',
  '/_app/org/$slug/$',
  '/new/$slug/$',
])

/**
 * Returns the matched leaf route pattern without a trailing slash on index routes
 * (e.g. `/project/$ref/sql/$id`, `/project/$ref`, `/`).
 *
 * Falls back to `location.pathname` when rendered outside a matched child route
 * (such as component tests mounted with a bare root or synthetic catch-all route).
 */
export function useRoutePattern(): string {
  return useRouterState({
    select: ({ matches, location }) => {
      const leaf = matches.at(-1)
      const routeId: string | undefined = leaf?.routeId
      if (!leaf || !routeId || SYNTHETIC_CATCHALL_ROUTE_IDS.has(routeId)) {
        return location.pathname
      }
      return leaf.fullPath.replace(/(.)\/$/, '$1')
    },
  })
}
